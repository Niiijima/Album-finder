import express from 'express';
import FavoriteAlbum from '../models/FavoriteAlbum.js';

const router = express.Router();

// 1. ADD ALBUM TO FAVORITES
router.post('/', async (req, res) => {
  const { spotifyId, name, artist, imageUrl, releaseDate, spotifyUrl, personalRating, notes } = req.body;

  if (!spotifyId || !name || !artist) {
    return res.status(400).json({ error: 'Missing required album details (spotifyId, name, artist)' });
  }

  try {
    const newFavorite = new FavoriteAlbum({
      spotifyId,
      name,
      artist,
      imageUrl,
      releaseDate,
      spotifyUrl,
      personalRating,
      notes
    });

    const savedAlbum = await newFavorite.save();
    res.status(201).json(savedAlbum);
  } catch (error) {
    // Handle MongoDB duplicate key error code (11000) gracefully
    if (error.code === 11000) {
      return res.status(400).json({ error: 'This album is already in your catalog' });
    }
    console.error('Error saving favorite album:', error.message);
    res.status(500).json({ error: 'Failed to catalog album' });
  }
});

// 2. GET ALL FAVORITE ALBUMS
router.get('/', async (req, res) => {
  try {
    const catalog = await FavoriteAlbum.find().sort({ addedAt: -1 }); // Newest additions first
    res.json(catalog);
  } catch (error) {
    console.error('Error fetching catalog:', error.message);
    res.status(500).json({ error: 'Failed to retrieve catalog' });
  }
});

// 3. UPDATE PERSONAL RATING OR NOTES
router.patch('/:id', async (req, res) => {
  const { id } = req.params; // Expects the MongoDB _id
  const { personalRating, notes } = req.body;

  try {
    const updatedAlbum = await FavoriteAlbum.findByIdAndUpdate(
      id,
      { $set: { personalRating, notes } },
      { new: true, runValidators: true } // Returns the modified document and checks schema limits
    );

    if (!updatedAlbum) {
      return res.status(404).json({ error: 'Album not found in catalog' });
    }

    res.json(updatedAlbum);
  } catch (error) {
    console.error('Error updating album details:', error.message);
    res.status(500).json({ error: 'Failed to update catalog entry' });
  }
});

// 4. REMOVE ALBUM FROM FAVORITES
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const deletedAlbum = await FavoriteAlbum.findByIdAndDelete(id);

    if (!deletedAlbum) {
      return res.status(404).json({ error: 'Album not found in catalog' });
    }

    res.json({ message: `Successfully removed "${deletedAlbum.name}" from your catalog` });
  } catch (error) {
    console.error('Error deleting album:', error.message);
    res.status(500).json({ error: 'Failed to remove album from catalog' });
  }
});

export default router;