const { Pool } = require("pg");

class PlaylistsService {
  constructor() {
    this._pool = new Pool();
  }

  async getSongsFromPlaylist(playlistId) {
    const query = {
      text: `SELECT p.id, p.name, s.id as song_id, s.title, s.performer
             FROM playlists p
             LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
             LEFT JOIN songs s ON s.id = ps.song_id
             WHERE p.id = $1`,
      values: [playlistId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new Error("Playlist tidak ditemukan");
    }

    const playlist = {
      id: result.rows[0].id,
      name: result.rows[0].name,
      songs: result.rows
        .filter((row) => row.song_id)
        .map((row) => ({
          id: row.song_id,
          title: row.title,
          performer: row.performer,
        })),
    };

    return playlist;
  }
}

module.exports = PlaylistsService;
