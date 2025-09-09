
import React, { useState, useMemo } from 'react';
import type { BookingActivity, BookingDetails } from '../../types';
import { PencilIcon, TrashIcon } from '../../components/icons';
import { ROOM_DETAILS } from '../../constants';
import EditBookingModal from '../../components/admin/EditBookingModal';
import ConfirmationModal from '../../components/admin/ConfirmationModal';

interface AdminBookingsPageProps {
    bookings: BookingActivity[];
    onUpdateBooking: (id: string, updates: Partial<Omit<BookingActivity, 'id'>>) => void;
    onDeleteBooking: (id: string) => void;
}

const statusClasses: Record<BookingDetails['status'], string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    declined: 'bg-gray-100 text-gray-800',
};

const AdminBookingsPage: React.FC<AdminBookingsPageProps> = ({ bookings, onUpdateBooking, onDeleteBooking }) => {
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [editingBooking, setEditingBooking] = useState<BookingActivity | null>(null);
    const [deletingBookingId, setDeletingBookingId] = useState<string | null>(null);

    const filteredBookings = useMemo(() => {
        return bookings
            .filter(booking => filter === 'all' || booking.details.status === filter)
            .filter(booking =>
                booking.details.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                booking.details.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                ROOM_DETAILS.find(r => r.id === booking.details.roomId)?.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [bookings, filter, searchTerm]);

    // FIX: Pass a full `BookingDetails` object to `onUpdateBooking` to resolve type error.
    // The handler in App.tsx is robust enough to handle partial or full updates, but providing the
    // full object here is the safest way to satisfy the TypeScript compiler.
    const handleStatusChange = (id: string, status: BookingDetails['status']) => {
        const bookingToUpdate = bookings.find(b => b.id === id);
        if (!bookingToUpdate) return;
        
        onUpdateBooking(id, {
            details: { ...bookingToUpdate.details, status }
        });
    };
    
    const handleSaveEdit = (updates: Partial<Omit<BookingActivity, 'id'>>) => {
        if (editingBooking) {
            onUpdateBooking(editingBooking.id, updates);
        }
    };
    
    const handleDeleteConfirm = () => {
        if (deletingBookingId) {
            onDeleteBooking(deletingBookingId);
            setDeletingBookingId(null);
        }
    };
    
    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Manage Bookings</h1>

            <div className="mb-4 bg-white p-4 rounded-lg shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="w-full sm:w-auto">
                    <input
                        type="text"
                        placeholder="Search by name, email, or room..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full sm:w-64 px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
                <div className="flex gap-2">
                    {['all', 'pending', 'confirmed', 'cancelled', 'declined'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors ${
                                filter === status ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredBookings.map(booking => {
                                const room = ROOM_DETAILS.find(r => r.id === booking.details.roomId);
                                return (
                                    <tr key={booking.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{booking.details.guestName}</div>
                                            <div className="text-sm text-gray-500">{booking.details.email}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{room?.name || 'Unknown Room'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {booking.details.checkIn} - {booking.details.checkOut}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">₱{booking.details.price.toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <select
                                                value={booking.details.status}
                                                onChange={(e) => handleStatusChange(booking.id, e.target.value as BookingDetails['status'])}
                                                className={`text-xs font-semibold rounded-full px-2 py-1 leading-tight capitalize border-none focus:ring-2 focus:ring-primary/50 ${statusClasses[booking.details.status]}`}
                                            >
                                                <option value="pending">pending</option>
                                                <option value="confirmed">confirmed</option>
                                                <option value="cancelled">cancelled</option>
                                                <option value="declined">declined</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end items-center gap-2">
                                                <button onClick={() => setEditingBooking(booking)} className="text-primary hover:text-primary-dark p-1" aria-label="Edit booking">
                                                    <PencilIcon className="w-5 h-5" />
                                                </button>
                                                <button onClick={() => setDeletingBookingId(booking.id)} className="text-red-600 hover:text-red-800 p-1" aria-label="Delete booking">
                                                    <TrashIcon className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                 {filteredBookings.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        No bookings found matching your criteria.
                    </div>
                 )}
            </div>

            {editingBooking && (
                <EditBookingModal
                    isOpen={!!editingBooking}
                    onClose={() => setEditingBooking(null)}
                    onSave={handleSaveEdit}
                    booking={editingBooking}
                />
            )}
            
            {deletingBookingId && (
                 <ConfirmationModal
                    isOpen={!!deletingBookingId}
                    onClose={() => setDeletingBookingId(null)}
                    onConfirm={handleDeleteConfirm}
                    title="Delete Booking"
                    message="Are you sure you want to delete this booking? This action cannot be undone."
                 />
            )}
        </div>
    );
};

export default AdminBookingsPage;
