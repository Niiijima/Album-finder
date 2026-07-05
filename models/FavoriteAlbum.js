import mongoose from 'mongoose';

const favoriteAlbumSchema = new mongoose.Schema({
  spotifyId: {
    type: String,
    required: true,
    unique: true, // Prevents duplicate entries of the same album
    index: true   // Speeds up search queries
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  artist: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    default: null
  },
  releaseDate: {
    type: String
  },
  spotifyUrl: {
    type: String
  },
  // Custom user metadata to show database writes and updates
  personalRating: {
    type: Number,
    min: 1,
    max: 5,
    default: null
  },
  notes: {
    type: String,
    trim: true,
    maxLength: 500
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('FavoriteAlbum', favoriteAlbumSchema);