import { Review, User, Service, Ticket } from '../models/index.js';
import sequelize from '../config/database.js';

export const addReview = async (req, res) => {
  try {
    const { serviceId, rating, comment } = req.body;
    const userId = req.user.id;

    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    // Verify user has completed a service
    const completedTicket = await Ticket.findOne({
      where: { userId, serviceId, status: 'COMPLETED' }
    });

    if (!completedTicket) {
      return res.status(400).json({
        success: false,
        message: 'You can only review services that you have completed.'
      });
    }

    const review = await Review.create({
      userId,
      serviceId,
      rating,
      comment
    });

    return res.status(201).json({
      success: true,
      message: 'Review added successfully.',
      review
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getServiceReviews = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const reviews = await Review.findAll({
      where: { serviceId },
      include: [{ model: User, attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']]
    });

    const avgData = await Review.findOne({
      where: { serviceId },
      attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'avgRating']]
    });

    const averageRating = avgData?.get('avgRating') ? parseFloat(avgData.get('avgRating')).toFixed(1) : 0;

    return res.status(200).json({
      success: true,
      averageRating: Number(averageRating),
      reviewsCount: reviews.length,
      reviews
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { userId: req.user.id },
      include: [Service]
    });

    return res.status(200).json({ success: true, reviews });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const review = await Review.findByPk(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    if (review.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to update this review.' });
    }

    await review.update({ rating, comment });

    return res.status(200).json({
      success: true,
      message: 'Review updated successfully.',
      review
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    if (review.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this review.' });
    }

    await review.destroy();

    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};