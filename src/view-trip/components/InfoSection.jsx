import useWikiImage from '@/components/custom/useWikiImage';
import React from 'react'

function InfoSection({trip}) {
  const location = trip?.userSelection?.location;
 const parts = location?.split(",").map((p) => p.trim()) || [];
const city = parts[0];
const country = parts.at(-1);
const photoUrl = useWikiImage(
  city && `${city} temple`,
  city && `${city} heritage monument`,
  country && `${country} heritage monument`
);
  return (
    <div>
      <img src={photoUrl} alt={location} className='h-[330px] w-full object-cover rounded-xl'/>
      <div className='flex justify-between items-center'>
        <div className='my-6 flex flex-col gap-2'>
          <h2 className='font-bold text-2xl'>{location}</h2>
          <div className='flex flex-wrap gap-6 mt-4'>
            <h2 className='bg-gray-200 font-medium text-gray-600 rounded-full p-1 px-4 md:text-md'>🗓️ {trip?.userSelection?.totalDays} Day</h2>
            <h2 className='bg-gray-200 font-medium text-gray-600 rounded-full p-1 px-4 md:text-md'>👩‍👧‍👦 Number of Travelers: {trip?.userSelection?.traveler}</h2>
            <h2 className='bg-gray-200 font-medium text-gray-600 rounded-full p-1 px-4 md:text-md'>💵 {trip?.userSelection?.budget} Budget</h2>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InfoSection