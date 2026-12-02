const motionClips = [...document.querySelectorAll("#motion-retargeting .motion-demos video")];
let referenceClip = motionClips[0];

function matchTime(source, target, tolerance) {
  if (Math.abs(source.currentTime - target.currentTime) > tolerance) {
    target.currentTime = source.currentTime;
  }
}

function linkClips(source, other) {
  source.addEventListener("play", () => {
    if (source.paused || !other.paused) return;
    referenceClip = source;
    matchTime(source, other, 0.04);
    other.play().catch(error => {
      if (error.name !== "AbortError") source.pause();
    });
  });

  source.addEventListener("pause", () => {
    if (!source.paused || other.paused) return;
    other.pause();
    matchTime(source, other, 0.04);
  });

  source.addEventListener("seeking", () => matchTime(source, other, 0.05));
  source.addEventListener("ratechange", () => {
    if (other.playbackRate !== source.playbackRate) other.playbackRate = source.playbackRate;
  });

  // Align the second view after buffering without seeking on every frame.
  function correctDrift() {
    if (source === referenceClip && !source.paused && !other.paused &&
        !source.seeking && !other.seeking && other.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      matchTime(source, other, 0.12);
    }
  }
  source.addEventListener("timeupdate", correctDrift);
  other.addEventListener("playing", correctDrift);
}

linkClips(motionClips[0], motionClips[1]);
linkClips(motionClips[1], motionClips[0]);
