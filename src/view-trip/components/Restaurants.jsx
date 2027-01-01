import React, { useEffect, useState } from 'react'

const FALLBACK = '/road-trip-vacation.jpg';
const NOT_A_PHOTO = /\.svg|map|flag|logo|seal|emblem|portrait/i;

async function wiki(extra) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', origin: '*', redirects: '1',
    prop: 'pageimages|coordinates', piprop: 'thumbnail|name',
    pithumbsize: '640', pilimit: '10', colimit: 'max', ...extra,
  });
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`);
  const data = await res.json();
  return Object.values(data.query?.pages || {})
    .sort((a, b) => (a.index || 0) - (b.index || 0))
    .filter((p) => p.thumbnail && !NOT_A_PHOTO.test(p.pageimage));
}

async function findPhoto(name, cuisine) {
  // 1. The restaurant itself: exact title, and it must be a mapped place
  for (const title of [`${name} (restaurant)`, name]) {
    const hit = (await wiki({ titles: title })).find((p) => p.coordinates);
    if (hit) return { src: hit.thumbnail.source, real: true };
  }
  // 2. Otherwise a food photo for the cuisine
  const type = cuisine?.split(/[\/,&]/)[0].trim() || 'Restaurant';
  const pages = await wiki({
    generator: 'search', gsrsearch: `${type} cuisine dish food`, gsrlimit: '10',
  });
  const hit = pages.find((p) => !p.coordinates);
  return hit && { src: hit.thumbnail.source, real: false };
}

function RestaurantCard({ item }) {
  const [photo, setPhoto] = useState({ src: FALLBACK, real: false });

  useEffect(() => {
    let active = true;
    findPhoto(item.restaurantName, item.cuisine)
      .then((p) => active && p && setPhoto(p))
      .catch(console.error);
    return () => { active = false; };
  }, [item.restaurantName, item.cuisine]);

  const query = encodeURIComponent(`${item.restaurantName}, ${item.address}`);

  return (
    <a target='_blank' rel='noreferrer'
      href={'https://www.google.com/maps/search/?api=1&query=' + query}
      className='border rounded-xl overflow-hidden bg-gray-50 hover:scale-105 hover:shadow-md transition-all'>
      <img src={photo.src} alt={item.restaurantName} className='h-[160px] w-full object-cover' />
      <div className='p-4'>
        {!photo.real && <p className='text-[10px] text-gray-400'>Illustrative photo</p>}
        <h2 className='font-medium'>🍽️ {item.restaurantName}</h2>
        <p className='text-xs text-gray-500'>📍{item.address}</p>
        <p className='text-sm mt-2'>{item.cuisine}</p>
        <p className='text-sm'>Try: {item.famousDish}</p>
        <p className='text-sm'>💰{item.priceRange}</p>
        <p className='text-sm'>⭐{item.rating}</p>
      </div>
    </a>
  )
}

function Restaurants({ trip }) {
  const list = trip?.tripData?.restaurantOptions;
  if (!list?.length) return null;

  return (
    <div>
      <h2 className='font-bold text-xl my-7'>Restaurant Recommendations</h2>
      <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6'>
        {list.map((item, index) => <RestaurantCard key={index} item={item} />)}
      </div>
    </div>
  )
}

export default Restaurants