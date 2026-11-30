import {usestate, useEffect, useContext} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import api from '../api/axios';
import {AuthContext} from '../context/AuthContext';
import { FaCalendar, FaMapMarkerAlt, FaChair, FaMoneyBillWave } from 'react-icons/fa';

import React from 'react'

const EventDetail = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const {user} = useContext(AuthContext);
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [otp, setOtp] = useState('');
    const [showOTP, setShowOTP] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        const fetchEvent = async () => {
            try{
                const{data} = await api.get(`/events/${id}`);
                setEvent(data)
            }catch(err){
                setError('Failed to fetch event details');
            }finally{
                setLoading(false);
            }
        }
        fetchEvent();
    },[id]);

    const handleBooking = async () =>{
        if(!user){
            navigate('/login');
            return;
        }
        setBookingLoading(true);
        setError('');
        setSuccessMsg('');

        try{
            if(!showOTP){
                await api.post('/bookings/send-otp');
                setOTP(true);
                setSuccessMsg('OTP sent to your registetred email. Please enter the OTP to confirm booking.');
            }else{
                await api.post('/bookings,{eventId: event._id, otp}');
                setSuccessMsg('Booking requested! Awaiting admin confirmation.');
                setShowOTP(false);

                setEvent({...event, availableSeats: event.availableSeats - 1});
            }
        } catch(err){
            setError(err.response?.data?.message || 'Booking failed');
        } finally{
            setBookingLoading(false);
        }
    };


  if(loading) return <div className='text-center py-20 text-xl font-semibold'>Loading...</div>;
  if(error && !event) return <div className='text-center py-20 text-xl text-red-500'>{error || 'Event not found'}</div> 

  const isSoldOut = event.availableSeats <=0;

  return (
    
  )
}

export default EventDetail