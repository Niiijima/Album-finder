// routes/albums.js
import express from 'express';
import axios from 'axios';
import { ensureValidToken } from '../middleware.js'; 

const router = express.Router();
// Search for albums
router.get('/search', ensureValidToken, async (req, res) => {
  const { query } = req.query;

  if (!query) {
    return res.status(400).json({ error: 'Search query parameter is required' });
  }

  try {
    const response = await axios.get('https://api.spotify.com/v1/search', {
      headers: { 'Authorization': `Bearer ${req.spotifyToken}` },
      params: { q: query, type: 'album', limit: 12 }
    });

    // Map and sanitize the payload for the client
    const cleanAlbums = response.data.albums.items.map(album => ({
      id: album.id,
      name: album.name,
      artist: album.artists.map(a => a.name).join(', '),
      releaseDate: album.release_date,
      totalTracks: album.total_tracks,
      imageUrl: album.images[0]?.url || null,
      spotifyUrl: album.external_urls.spotify
    }));

    res.json({ results: cleanAlbums });
  } catch (error) {
    console.error('Spotify Search API Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to search albums' });
  }
});

export default router;