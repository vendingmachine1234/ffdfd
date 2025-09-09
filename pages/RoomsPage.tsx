import React from 'react';
import type { RoomInfo } from '../types';
import RoomResultCard from '../components/hotel/RoomResultCard';

interface RoomsPageProps {
    rooms: RoomInfo[];
    onSelectRoom: (room: RoomInfo) => void;
}

const RoomsPage: React.FC<RoomsPageProps> = ({ rooms, onSelectRoom }) => {
    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="container mx-auto px-4 py-12">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">Our Rooms</h1>
                    <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">Discover our collection of beautifully designed rooms, each offering a unique experience. Find the perfect space for your stay.</p>
                </div>

                <div className="w-full">
                    <div className="space-y-6">
                        {rooms.map((room) => (
                            <RoomResultCard
                                key={room.id}
                                room={room}
                                onSelect={onSelectRoom}
                                // Pass a default date, as this page is for browsing, not specific searching
                                checkInDate={new Date().toISOString().split('T')[0]} 
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoomsPage;