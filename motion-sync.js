const motionClips = [...document.querySelectorAll("#motion-retargeting .motion-demos video")];
const bufferingPauses = new Set();
let referenceClip = motionClips[0];
let wantsPlayback = false;
let buffering = false;

function alignTime(clip, time, tolerance = 0.04) {
  if (Math.abs(clip.currentTime - time) > tolerance) clip.currentTime = time;
}

function playTogether() {
  for (const clip of motionClips) {
    if (clip.paused) {
      clip.play().catch(error => {
        if (error.name !== "AbortError") stopTogether();
      });
    }
  }
}

function stopTogether() {
  wantsPlayback = false;
  buffering = false;
  for (const clip of motionClips) clip.pause();
}

// A decoder can be ready several frames before the other after a seek or a cold load.
function checkBuffers() {
  if (!wantsPlayback) return;
  const canAdvance = clip => clip.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA;
  if (!motionClips.every(canAdvance)) {
    buffering = true;
    for (const clip of motionClips) {
      if (canAdvance(clip) && !clip.paused) {
        bufferingPauses.add(clip);
        clip.pause();
      }
    }
  } else if (buffering) {
    buffering = false;
    const commonTime = Math.min(...motionClips.map(clip => clip.currentTime));
    for (const clip of motionClips) alignTime(clip, commonTime);
    playTogether();
  }
}

function linkClips(source, other) {
  source.addEventListener("play", () => {
    if (source.paused || wantsPlayback) return;
    referenceClip = source;
    wantsPlayback = true;
    alignTime(other, source.currentTime);
    playTogether();
  });

  source.addEventListener("pause", () => {
    if (bufferingPauses.delete(source) || !source.paused || !wantsPlayback) return;
    stopTogether();
    alignTime(other, source.currentTime, source.ended ? 0 : 0.04);
  });

  source.addEventListener("seeking", () => alignTime(other, source.currentTime));
  source.addEventListener("ratechange", () => {
    if (other.playbackRate !== source.playbackRate) other.playbackRate = source.playbackRate;
  });
  for (const event of ["playing", "waiting", "canplay"]) {
    source.addEventListener(event, checkBuffers);
  }
  source.addEventListener("timeupdate", () => {
    if (source === referenceClip && wantsPlayback && !buffering && !source.paused &&
        !other.paused && !source.seeking && !other.seeking) {
      alignTime(other, source.currentTime, 0.10);
    }
  });
}

linkClips(motionClips[0], motionClips[1]);
linkClips(motionClips[1], motionClips[0]);
