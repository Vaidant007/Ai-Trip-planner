import { Button } from '@/components/ui/button';
import useWikiImage from '@/components/custom/useWikiImage';
import React from 'react'
import { FaLocationDot } from "react-icons/fa6";
import { Link } from 'react-router-dom';

function PlaceCardItem({ place }) {
    const cleanName = place?.placeName?.replace(/ (Arrival|Exploration|Experience|Tour|Visit)\b.*$/i, "");
    const area = place?.placeName?.split(" ").slice(0, 2).join(" ");
    const photoUrl = useWikiImage(cleanName, area);
    const mapQuery = encodeURIComponent(`${place?.placeName}, ${place?.geoCoordinates}`);

    return (
        <div>
            <Link to={'https://www.google.com/maps/search/?api=1&query=' + mapQuery} target='_blank'>
                <div className='my-4 bg-gray-50 p-2 gap-2 border rounded-lg flex hover:scale-105 transition-all hover:shadow-md cursor-pointer'>
                    <div className='py-2 mx-3 shrink-0'>
                        <img src={photoUrl} alt={place?.placeName} className='w-[140px] h-[140px] rounded-xl object-cover' />
                    </div>
                    <div className='flex-1'>
                        <h2 className='font-medium text-sm text-orange-600'>{place?.time}</h2>
                        <h2 className='font-bold'>{place?.placeName}</h2>
                        <p className='text-sm text-gray-500'>{place?.placeDetails}</p>
                        <h2 className='text-blue-700 text-sm'>{place?.ticketPricing}</h2>
                        <h2 className='text-sm text-yellow-500'>⭐{place?.rating}</h2>
                    </div>
                    <div className='mt-36'>
                        <Button><FaLocationDot /></Button>
                    </div>
                </div>
            </Link>
        </div>
    )
}

export default PlaceCardItem