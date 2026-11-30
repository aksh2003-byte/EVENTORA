const Booking = require('../models/Booking')
const OTP = require('../models/OTP');
const Event = require('../models/Event');
const { sendOtpEmail, sendBookingEmail } = require('../utils/email');

const genrateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}
exports.sendBookingOTP = async (req, res) => {
    try {
        const otp = genrateOtp();
        await OTP.findOneAndDelete({ email: req.user.email, action: 'event_booking' });
        await OTP.create({ email: req.user.email, otp, action: 'event_booking' });
        await sendOtpEmail(req.user.email, otp, 'event_booking');
        res.json({ message: 'OTP sent successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error sending OTP', error: error.message });
    }
};


exports.bookEvent = async (req, res) => {
    try {
        const { eventId, otp } = req.body;

        const validOTP = await OTP.findOne({ email: req.user.email, otp, action: 'event_booking' });
        if (!validOTP) {
            return res.status(400).json({ error: 'Invalid or expired OTP' });

        }

        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }

        if (event.totalSeats <= 0) {
            return res.status(400).json({ error: 'No seats available' });
        }

        const existingBooking = await Booking.findOne({ userId: req.user._id, eventId });
        if (existingBooking) {
            return res.status(400).json({ error: 'You have already booked this event' })
        }

        const booking = await Booking.create({
            userId: req.user._id,
            eventId,
            status: 'pending',
            paymentStatus: 'non_paid',
            amount: event.ticketPrice
        });
        await OTP.deleteOne({ _id: validOTP._id })

        res.status(201).json({ message: 'Booking created. Please check your email', booking })
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

exports.confirmBooking = async (req, res) => {
    const paymentStatus = req.body.paymentStatus;
    if (!['paid', 'non_paid'].includes(paymentStatus)) {
        return res.status(400).json({ error: "Invalid Payment status" });
    }
    const booking = await Booking.findById(req.params.id).populate('eventId');
    if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status === 'confirmed') {
        return res.status(400).json({ error: 'Booking is aleready confirmed' });
    }

    const event = await Event.findById(booking.eventId._id);
    if (event.totalSeats <= 0) {
        return res.status(400).json({ error: 'No seats available' });
    }
    booking.status = 'confirmed';
    if (paymentStatus === 'paid') {
        booking.paymentStatus = paymentStatus;

    }
    await booking.save();
    event.totalSeats -= 1;
    await event.save();
    await sendBookingEmail(req.user.email, event.title, booking._id);

    res.json({ message: 'Booking confirmed' });
}

exports.getMyBookings = async (req, res) => {
    try {
        let bookings;

        if (req.user.role === 'admin') {
            bookings = await Booking.find()
                .populate('eventId')
                .populate('userId', 'name email')
                .sort({ createdAt: -1 });
        } else {
            bookings = await Booking.find({
                userId: req.user.id
            })
                .populate('eventId')
                .sort({ createdAt: -1 });
        }

        return res.status(200).json(bookings);

    } catch (error) {
        console.error('Get My Bookings Error:', error);

        return res.status(500).json({
            message: 'server Error',
            error: error.message
        });
    }
};

exports.cancelBooking = async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
        return res.status(400).json({ error: "Booking Not Found" });
    }

    if (booking.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: "Unauthorized" });
    }

    if (booking.status === 'confirmed') {
        const event = await Event.findById(booking.eventId._id);
        event.totalSeats += 1;
        await event.save();
    }

    await booking.remove();
    res.json({ message: 'Booking cancelled' });


}

