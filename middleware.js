// middleware.js
import axios from 'axios';

let spotifyAccessToken = '';
let tokenExpirationTime = 0; 

export const ensureValidToken = async (req, res, next) => {
  const currentTime = Date.now();

  if (spotifyAccessToken && currentTime < tokenExpirationTime) {
    req.spotifyToken = spotifyAccessToken;
    return next();
  }

  try {
    const authHeader = Buffer.from(
      `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
    ).toString('base64');

    const response = await axios.post(
      'https://accounts.spotify.com/api/token',
      'grant_type=client_credentials',
      {
        headers: {
          'Authorization': `Basic ${authHeader}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    spotifyAccessToken = response.data.access_token;
    tokenExpirationTime = Date.now() + (response.data.expires_in - 60) * 1000;

    req.spotifyToken = spotifyAccessToken;
    next();
  } catch (error) {
    console.error('Error authenticating with Spotify:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to authenticate with Spotify API' });
  }
};