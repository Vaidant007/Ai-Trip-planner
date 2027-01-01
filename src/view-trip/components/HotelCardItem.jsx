import React from 'react'
import { Link } from 'react-router-dom'
import useWikiImage from '@/components/custom/useWikiImage'

function HotelCardItem({item}) {
  const address = item?.hotelAddress?.split(",").map((p) => p.trim()) || [];
const country = address.at(-1);
const photoUrl = useWikiImage(
  item?.hotelName,
  address.slice(-2).join(" "),
  country && `${country} landmark`
);
  const mapQuery = encodeURIComponent(`${item?.hotelName}, ${item?.hotelAddress}`);

  return (
    <Link to={'https://www.google.com/maps/search/?api=1&query=' + mapQuery} target='_blank'>
      <div className='hover:scale-105 transition-all cursor-pointer'>
        <img src={photoUrl} alt={item?.hotelName} className='rounded-xl h-[180px] w-full object-cover'/>
        <div className='my-3 py-2'>
          <h2 className='font-medium'>{item?.hotelName}</h2>
          <h2 className='text-xs text-gray-500'>📍{item?.hotelAddress}</h2>
          <h2 className='text-sm'>💰{item?.price}</h2>
          <h2 className='text-sm'>⭐{item?.rating}</h2>
        </div>
      </div>
    </Link>
  )
}

export default HotelCardItem
