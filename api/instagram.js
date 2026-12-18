// Read-only feed for the school account. Never return credentials or Meta paging URLs.
const handle = 'hps.lahore';
const api = 'https://graph.instagram.com/v27.0/';
let snapshot;
let pending;

async function read(path, fields, token) {
  const url = new URL(path, api);
  url.searchParams.set('fields', fields);
  if (path.endsWith('/media')) url.searchParams.set('limit', '12');
  const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + token },
    signal: AbortSignal.timeout(5000), redirect: 'error'
  });
  if (!response.ok) throw Error('Instagram request failed');
  return response.json();
}

function post(item) {
  const image = item.media_type === 'VIDEO' ? item.thumbnail_url : item.media_url;
  try {
    const photo = new URL(image);
    const link = new URL(item.permalink);
    if (link.protocol !== 'https:' || !['www.instagram.com','instagram.com'].includes(link.hostname) ||
        !/^\/(hps\.lahore\/)?(p|reel|tv)\/[\w-]+\/?$/.test(link.pathname)) return;
    if (photo.protocol !== 'https:' || !/\.(cdninstagram\.com|fbcdn\.net)$/.test(photo.hostname)) return;
    return {
      image: photo.href, url: link.origin + link.pathname, date: new Date(item.timestamp).toISOString(),
      caption: String(item.caption || '').split('\n')[0].slice(0,160),
      video: item.media_type === 'VIDEO'
    };
  } catch { return; }
}

async function load(token) {
  const me = await read('me','user_id,username',token);
  const account = me.data?.[0] || me;
  if (account.username?.toLowerCase() !== handle || !/^\d+$/.test(account.user_id)) throw Error('Wrong account');
  const result = await read(account.user_id+'/media','caption,media_type,media_url,thumbnail_url,permalink,timestamp',token);
  return result.data.map(post).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
}

module.exports = async function instagram(req,res) {
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'GET') { res.statusCode=405; return res.end('{}'); }
  const token=process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return res.end('{"posts":[]}');
  if (!snapshot || snapshot.until < Date.now()) {
    pending ??= load(token).then(posts=>({posts,until:Date.now()+15*60*1000}))
      .catch(()=>({posts:[],until:Date.now()+60000})).finally(()=>{pending=undefined});
    snapshot=await pending;
  }
  res.end(JSON.stringify({posts:snapshot.posts}));
};
