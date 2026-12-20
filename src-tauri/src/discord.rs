use crate::pcm_stream::PcmHub;
use serde::Serialize;
use serenity::async_trait;
use serenity::model::channel::ChannelType;
use serenity::model::gateway::Ready;
use serenity::model::id::{ChannelId, GuildId};
use serenity::prelude::*;
use songbird::input::{Input, RawAdapter, YoutubeDl};
use songbird::{SerenityInit, Songbird};
use std::sync::Arc;
use tokio::sync::RwLock;

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VoiceChannelInfo {
    pub id: String,
    pub name: String,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GuildVoiceInfo {
    pub guild_id: String,
    pub guild_name: String,
    pub channels: Vec<VoiceChannelInfo>,
}

#[derive(Clone, Debug, Serialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct DiscordStatus {
    pub connected: bool,
    pub bot_tag: String,
    pub guild_id: Option<String>,
    pub channel_id: Option<String>,
    pub channel_name: Option<String>,
    pub guilds: Vec<GuildVoiceInfo>,
    pub dave_e2ee: bool,
}

pub struct DiscordBridge {
    status: Arc<RwLock<DiscordStatus>>,
    manager: Arc<RwLock<Option<Arc<Songbird>>>>,
    shard_shutdown: Arc<RwLock<Option<Arc<serenity::gateway::ShardManager>>>>,
    yt_track: Arc<RwLock<Option<songbird::tracks::TrackHandle>>>,
    pcm_hub: PcmHub,
    http_client: reqwest::Client,
}

struct Handler {
    status: Arc<RwLock<DiscordStatus>>,
}

#[async_trait]
impl EventHandler for Handler {
    async fn ready(&self, ctx: Context, ready: Ready) {
        let mut guilds_out = Vec::new();
        for g in &ready.guilds {
            if let Ok(partial) = g.id.to_partial_guild(&ctx.http).await {
                if let Ok(channels_map) = g.id.channels(&ctx.http).await {
                    let mut voice_channels: Vec<VoiceChannelInfo> = channels_map
                        .values()
                        .filter(|c| c.kind == ChannelType::Voice || c.kind == ChannelType::Stage)
                        .map(|c| VoiceChannelInfo {
                            id: c.id.get().to_string(),
                            name: c.name.clone(),
                        })
                        .collect();
                    voice_channels.sort_by(|a, b| a.name.cmp(&b.name));
                    guilds_out.push(GuildVoiceInfo {
                        guild_id: g.id.get().to_string(),
                        guild_name: partial.name,
                        channels: voice_channels,
                    });
                }
            }
        }
        let mut st = self.status.write().await;
        st.connected = true;
        st.bot_tag = ready.user.name.clone();
        st.guilds = guilds_out;
        st.dave_e2ee = true;
    }
}

impl DiscordBridge {
    pub fn new(pcm_hub: PcmHub) -> Self {
        Self {
            status: Arc::new(RwLock::new(DiscordStatus::default())),
            manager: Arc::new(RwLock::new(None)),
            shard_shutdown: Arc::new(RwLock::new(None)),
            yt_track: Arc::new(RwLock::new(None)),
            pcm_hub,
            http_client: reqwest::Client::new(),
        }
    }

    pub async fn status(&self) -> DiscordStatus {
        self.status.read().await.clone()
    }

    pub async fn connect(&self, token: String) -> Result<DiscordStatus, String> {
        let token = token.trim().to_string();
        if token.is_empty() {
            return Err("Token do bot Discord vazio.".into());
        }
        self.disconnect().await;

        let intents = GatewayIntents::GUILDS | GatewayIntents::GUILD_VOICE_STATES;
        let songbird_mgr = Songbird::serenity();
        let status_clone = self.status.clone();

        let mut client = Client::builder(&token, intents)
            .event_handler(Handler {
                status: status_clone,
            })
            .register_songbird_from_config(songbird::Config::default())
            .await
            .map_err(|e| format!("Falha ao autenticar bot Discord: {e}"))?;

        {
            let data = client.data.read().await;
            if let Some(mgr) = data.get::<songbird::SongbirdKey>() {
                *self.manager.write().await = Some(mgr.clone());
            } else {
                *self.manager.write().await = Some(songbird_mgr);
            }
        }
        *self.shard_shutdown.write().await = Some(client.shard_manager.clone());

        tokio::spawn(async move {
            let _ = client.start().await;
        });

        for _ in 0..40 {
            if self.status.read().await.connected {
                break;
            }
            tokio::time::sleep(std::time::Duration::from_millis(200)).await;
        }

        let st = self.status().await;
        if !st.connected {
            return Err("Bot demorou para responder ao gateway Discord. Verifique o token e intents.".into());
        }
        Ok(st)
    }

    pub async fn disconnect(&self) {
        if let Some(old) = self.yt_track.write().await.take() {
            let _ = old.stop();
        }
        if let Some(mgr) = self.manager.write().await.take() {
            if let Some(gid_str) = self.status.read().await.guild_id.clone() {
                if let Ok(gid) = gid_str.parse::<u64>() {
                    let _ = mgr.remove(GuildId::new(gid)).await;
                }
            }
        }
        if let Some(sm) = self.shard_shutdown.write().await.take() {
            sm.shutdown_all().await;
        }
        self.pcm_hub.clear();
        *self.status.write().await = DiscordStatus::default();
    }

    pub async fn join_channel(&self, guild_id_str: String, channel_id_str: String) -> Result<DiscordStatus, String> {
        let gid: u64 = guild_id_str.parse().map_err(|_| "guildId inválido")?;
        let cid: u64 = channel_id_str.parse().map_err(|_| "channelId inválido")?;

        let mgr = self
            .manager
            .read()
            .await
            .clone()
            .ok_or_else(|| "Bot Discord não conectado.")?;

        let handler_lock = mgr
            .join(GuildId::new(gid), ChannelId::new(cid))
            .await
            .map_err(|e| format!("Falha ao entrar no canal de voz (DAVE/Opus): {e}"))?;

        self.pcm_hub.clear();
        let raw = RawAdapter::new(self.pcm_hub.reader(), 48_000, 2);
        let input: Input = raw.into();

        {
            let mut handler = handler_lock.lock().await;
            handler.stop();
            let _ = handler.play_input(input);
        }

        let mut st = self.status.write().await;
        let ch_name = st
            .guilds
            .iter()
            .find(|g| g.guild_id == guild_id_str)
            .and_then(|g| g.channels.iter().find(|c| c.id == channel_id_str))
            .map(|c| c.name.clone())
            .unwrap_or_else(|| channel_id_str.clone());
        st.guild_id = Some(guild_id_str);
        st.channel_id = Some(channel_id_str);
        st.channel_name = Some(ch_name);
        Ok(st.clone())
    }

    pub async fn leave_channel(&self) -> Result<DiscordStatus, String> {
        self.stop_yt_smooth(500).await;
        if let Some(mgr) = self.manager.read().await.clone() {
            if let Some(gid_str) = self.status.read().await.guild_id.clone() {
                if let Ok(gid) = gid_str.parse::<u64>() {
                    let _ = mgr.remove(GuildId::new(gid)).await;
                }
            }
        }
        self.pcm_hub.clear();
        let mut st = self.status.write().await;
        st.guild_id = None;
        st.channel_id = None;
        st.channel_name = None;
        Ok(st.clone())
    }

    pub async fn stop_yt_smooth(&self, fade_ms: u64) {
        if let Some(prev) = self.yt_track.write().await.take() {
            let steps = 10u64;
            let step_ms = (fade_ms / steps).max(25);
            for i in (0..steps).rev() {
                let _ = prev.set_volume((i as f32) / (steps as f32));
                tokio::time::sleep(std::time::Duration::from_millis(step_ms)).await;
            }
            let _ = prev.stop();
        }
    }

    /// Stream YouTube/Web URL directly into Discord via yt-dlp + Songbird with smooth crossfade
    pub async fn play_yt_url(&self, url: String, fade_ms: Option<u64>) -> Result<String, String> {
        let mgr = self
            .manager
            .read()
            .await
            .clone()
            .ok_or_else(|| "Conecte o bot Discord primeiro.")?;
        let gid_str = self
            .status
            .read()
            .await
            .guild_id
            .clone()
            .ok_or_else(|| "Entre em um canal de voz primeiro.")?;
        let gid: u64 = gid_str.parse().map_err(|_| "guildId inválido")?;
        let handler_lock = mgr
            .get(GuildId::new(gid))
            .ok_or_else(|| "Sessão de voz não encontrada.")?;

        let ms = fade_ms.unwrap_or(1400).clamp(200, 6000);
        let old_handle = self.yt_track.write().await.take();
        if let Some(prev) = old_handle {
            tokio::spawn(async move {
                let steps = 12u64;
                let step_ms = (ms / steps).max(25);
                for i in (0..steps).rev() {
                    let _ = prev.set_volume((i as f32) / (steps as f32));
                    tokio::time::sleep(std::time::Duration::from_millis(step_ms)).await;
                }
                let _ = prev.stop();
            });
        }

        let src = YoutubeDl::new(self.http_client.clone(), url.clone());
        let handle = {
            let mut handler = handler_lock.lock().await;
            let h = handler.play_input(src.into());
            let _ = h.set_volume(0.05);
            h
        };

        *self.yt_track.write().await = Some(handle.clone());
        tokio::spawn(async move {
            let steps = 12u64;
            let step_ms = (ms / steps).max(25);
            for i in 1..=steps {
                let _ = handle.set_volume((i as f32) / (steps as f32));
                tokio::time::sleep(std::time::Duration::from_millis(step_ms)).await;
            }
        });

        Ok(format!("Crossfade Songbird/yt-dlp iniciado: {url}"))
    }
}
