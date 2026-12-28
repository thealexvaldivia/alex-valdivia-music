interface LiveVideo {
  id: string;
  title: string;
}

/** A thumbnail for a video that was added after the site was built, copied from one that is already there. */
function add(sample: HTMLElement, { id, title }: LiveVideo) {
  const item = sample.cloneNode(true) as HTMLElement;
  const link = item.querySelector('a')!;
  const image = item.querySelector('img')!;
  const text = item.querySelector('small')!;
  link.ariaLabel = link.ariaLabel!.replace(text.textContent!, () => title);
  link.href = `https://www.youtube.com/watch?v=${id}`;
  link.dataset.video = id;
  text.textContent = title;
  image.removeAttribute('srcset');
  image.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return item;
}

/** Brings each list in line with the playlist as it is on YouTube now. If that fails, the saved videos stay. */
export async function followPlaylist(lists: Iterable<HTMLElement>) {
  try {
    const response = await fetch('/api/live-videos');
    if (!response.ok) return;
    const videos: LiveVideo[] = await response.json();
    for (const list of lists) {
      const items = [...list.children] as HTMLElement[];
      const saved = new Map(items.map((item) => [item.querySelector('a')!.dataset.video, item]));
      list.replaceChildren(...videos.map((video) => saved.get(video.id) ?? add(items[0], video)));
    }
  } catch {
    /* Offline, or a host without the feed */
  }
}
