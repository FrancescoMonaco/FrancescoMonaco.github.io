(async function animateFavicon() {
  if (
    typeof ImageDecoder === 'undefined' ||
    /Firefox/i.test(navigator.userAgent) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const link = document.querySelector('link[rel~="icon"]');
  if (!link || !link.href) return;

  try {
    if (!(await ImageDecoder.isTypeSupported('image/gif'))) return;

    const response = await fetch(link.href);
    if (!response.ok) return;

    const decoder = new ImageDecoder({
      data: await response.arrayBuffer(),
      type: 'image/gif',
    });
    await decoder.tracks.ready;

    const frameCount = decoder.tracks.selectedTrack?.frameCount ?? 0;
    if (frameCount <= 1) {
      decoder.close();
      return;
    }

    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      decoder.close();
      return;
    }

    // Sample every 2nd frame for long GIFs to halve favicon repaints while keeping rotation speed
    const frameStep = frameCount > 12 ? 2 : 1;
    const frames = [];
    for (let i = 0; i < frameCount; i += frameStep) {
      const { image } = await decoder.decode({ frameIndex: i });
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(image, 0, 0, size, size);
      const baseDelay = Math.max(Math.round((image.duration || 100000) / 1000), 50);
      image.close();
      frames.push({ url: canvas.toDataURL('image/png'), delay: baseDelay * frameStep });
    }
    decoder.close();

    link.type = 'image/png';
    let index = 0;
    let timerId = null;

    const step = () => {
      if (document.hidden) {
        timerId = null;
        return;
      }
      link.href = frames[index].url;
      const delay = frames[index].delay;
      index = (index + 1) % frames.length;
      timerId = setTimeout(step, delay);
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(timerId);
        timerId = null;
      } else if (timerId === null) {
        step();
      }
    });

    if (!document.hidden) {
      step();
    } else {
      link.href = frames[0].url;
    }
  } catch {
    // Keep the static GIF favicon as fallback
  }
})();
