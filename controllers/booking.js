const mongoose = require("mongoose");
const Listing = require("../models/listing");
const Booking = require("../models/booking");

module.exports.showBookingForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing does not exist!");
    return res.redirect("/listings");
  }

  res.render("booking/new.ejs", { listing });
};

module.exports.createBooking = async (req, res) => {
  const { id } = req.params;
  const { checkIn, checkOut, guests } = req.body.booking;

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (checkInDate >= checkOutDate) {
    req.flash("error", "Check-out date must be after check-in date.");
    return res.redirect(`/listings/${id}/book`);
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      // Updates one Listing document, making concurrent booking attempts conflict.
      const listing = await Listing.findByIdAndUpdate(
        id,
        { $inc: { bookingVersion: 1 } },
        { new: true, session }
      );

      if (!listing) {
        throw new Error("Listing does not exist.");
      }

      // An overlap exists if:
      // existing check-in < requested check-out
      // AND existing check-out > requested check-in
      const conflictingBooking = await Booking.findOne({
        listing: id,
        status: "confirmed",
        checkIn: { $lt: checkOutDate },
        checkOut: { $gt: checkInDate },
      }).session(session);

      if (conflictingBooking) {
        throw new Error("These dates are already booked.");
      }

      await Booking.create(
        [
          {
            listing: id,
            guest: req.user._id,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            guests,
            status: "confirmed",
            paymentMethod: "pay_at_property",
          },
        ],
        { session }
      );
    });

    req.flash("success", "Booking confirmed! Pay at the property.");
    res.redirect(`/listings/${id}`);
  } catch (error) {
    req.flash("error", error.message || "Could not create booking.");
    res.redirect(`/listings/${id}/book`);
  } finally {
    await session.endSession();
  }
};

module.exports.myBookings = async (req, res) => {
  const bookings = await Booking.find({
    guest: req.user._id,
  })
    .populate("listing")
    .sort({ checkIn: 1 });

  res.render("booking/index.ejs", { bookings });
};

module.exports.cancelBooking = async (req, res) => {
  const { bookingId } = req.params;

  const booking = await Booking.findOne({
    _id: bookingId,
    guest: req.user._id,
  });

  if (!booking) {
    req.flash("error", "Booking not found.");
    return res.redirect("/bookings");
  }

  booking.status = "cancelled";
  await booking.save();

  req.flash("success", "Booking cancelled.");
  res.redirect("/bookings");
};