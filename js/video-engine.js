/**
 * Fullscreen Video Engine
 * - Seamlessly plays YouTube 4K Forest video (https://youtu.be/4bHUsy74Fss)
 * - Loops strictly from 14s (00:14) to 90s (01:30)
 * - Automatically detects and plays local video (forest.mp4 or video.mp4) if uploaded!
 */

class VideoEngine {
  constructor() {
    this.localVideo = document.getElementById('local-forest-video');
    this.ytIframe = document.getElementById('yt-fullscreen-iframe');
    this.audioBtn = document.getElementById('forest-audio-btn');
    this.player = null;
    this.isMuted = true;
    this.startTime = 14;
    this.endTime = 90;
    this.checkInterval = null;

    this.init();
  }

  init() {
    this.checkLocalVideo();
    this.setupAudioToggle();
    this.setupYouTubeAPI();
    this.startLoopMonitor();
  }

  /**
   * Checks if user has dropped a local video into the folder.
   */
  checkLocalVideo() {
    if (!this.localVideo) return;

    const testSources = ['forest.mp4', 'video.mp4', 'nature.mp4', 'cairo.mp4'];
    const trySource = (index) => {
      if (index >= testSources.length) return;
      const src = testSources[index];
      const videoTest = document.createElement('video');
      videoTest.src = src;
      videoTest.oncanplay = () => {
        // Found local video!
        this.localVideo.src = src;
        this.localVideo.style.display = 'block';
        if (this.ytIframe && this.ytIframe.parentElement) {
          this.ytIframe.parentElement.style.display = 'none';
        }
        this.localVideo.currentTime = this.startTime;
        this.localVideo.play().catch(() => {});
        console.log(`[VideoEngine] Using local video: ${src}`);
      };
      videoTest.onerror = () => {
        trySource(index + 1);
      };
    };

    trySource(0);
  }

  setupYouTubeAPI() {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScript = document.getElementsByTagName('script')[0];
      firstScript.parentNode.insertBefore(tag, firstScript);
    }

    const bindPlayer = () => {
      if (window.YT && window.YT.Player && this.ytIframe) {
        try {
          this.player = new YT.Player(this.ytIframe, {
            events: {
              onReady: (e) => {
                try {
                  e.target.mute();
                  e.target.seekTo(14, true);
                  e.target.playVideo();
                } catch (err) {}
              },
              onStateChange: (e) => {
                if (e.data === YT.PlayerState.ENDED) {
                  this.seekTo(14);
                }
              }
            }
          });
        } catch (e) {}
      } else {
        setTimeout(bindPlayer, 250);
      }
    };

    window.onYouTubeIframeAPIReady = bindPlayer;
    setTimeout(bindPlayer, 600);
  }

  startLoopMonitor() {
    if (this.checkInterval) clearInterval(this.checkInterval);

    this.checkInterval = setInterval(() => {
      // If local video is active
      if (this.localVideo && this.localVideo.style.display !== 'none') {
        if (this.localVideo.currentTime >= this.endTime || this.localVideo.currentTime < this.startTime - 1) {
          this.localVideo.currentTime = this.startTime;
          this.localVideo.play().catch(() => {});
        }
        return;
      }

      // If YouTube video is active
      if (this.player && typeof this.player.getCurrentTime === 'function') {
        try {
          const t = this.player.getCurrentTime();
          if (t >= this.endTime || (t < this.startTime - 1 && t > 1)) {
            this.seekTo(this.startTime);
          }
        } catch (e) {}
      }
    }, 200);
  }

  seekTo(sec) {
    if (this.localVideo && this.localVideo.style.display !== 'none') {
      this.localVideo.currentTime = sec;
      this.localVideo.play().catch(() => {});
      return;
    }

    if (this.player && typeof this.player.seekTo === 'function') {
      try {
        this.player.seekTo(sec, true);
        this.player.playVideo();
      } catch (e) {}
    } else if (this.ytIframe && this.ytIframe.contentWindow) {
      this.ytIframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'seekTo', args: [sec, true] }),
        '*'
      );
      this.ytIframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'playVideo' }),
        '*'
      );
    }
  }

  play() {
    if (this.localVideo && this.localVideo.style.display !== 'none') {
      this.localVideo.play().catch(() => {});
      return;
    }
    this.seekTo(this.startTime);
  }

  setupAudioToggle() {
    if (!this.audioBtn) return;

    this.audioBtn.addEventListener('click', () => {
      this.isMuted = !this.isMuted;

      if (this.localVideo && this.localVideo.style.display !== 'none') {
        this.localVideo.muted = this.isMuted;
      } else if (this.player && typeof this.player.isMuted === 'function') {
        try {
          if (this.isMuted) {
            this.player.mute();
          } else {
            this.player.unMute();
            this.player.setVolume(85);
          }
        } catch (e) {}
      } else if (this.ytIframe && this.ytIframe.contentWindow) {
        this.ytIframe.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: this.isMuted ? 'mute' : 'unMute' }),
          '*'
        );
      }

      this.audioBtn.innerHTML = this.isMuted
        ? `<i data-lucide="volume-x" style="width:14px;height:14px;"></i> <span>Forest Sound: Off</span>`
        : `<i data-lucide="volume-2" style="width:14px;height:14px;color:#34d399;"></i> <span style="color:#34d399;">Forest Sound: On</span>`;

      if (window.lucide) window.lucide.createIcons();
    });
  }
}

function initVideoEngine() {
  window.videoEngine = new VideoEngine();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initVideoEngine);
} else {
  initVideoEngine();
}
