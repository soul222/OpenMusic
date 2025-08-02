const { Pool } = require("pg");
const { nanoid } = require("nanoid");
const InvariantError = require("../../exceptions/InvariantError");
const NotFoundError = require("../../exceptions/NotFoundError");

class AlbumsService {
  constructor(cacheService) {
    this._pool = new Pool();
    this._cacheService = cacheService;
  }

  async _executeQuery(query) {
    return this._pool.query(query);
  }

  async addAlbum({ name, year }) {
    const id = `album-${nanoid(16)}`;
    const query = {
      text: "INSERT INTO albums (id, name, year) VALUES ($1, $2, $3) RETURNING id",
      values: [id, name, year],
    };

    const { rows } = await this._executeQuery(query);
    if (!rows[0]?.id) throw new InvariantError("Album gagal ditambahkan");

    return rows[0].id;
  }

  async getAlbumById(id) {
    const albumQuery = {
      text: "SELECT id, name, year, cover FROM albums WHERE id = $1",
      values: [id],
    };
    const albumResult = await this._executeQuery(albumQuery);
    if (!albumResult.rowCount) throw new NotFoundError("Album tidak ditemukan");

    const songsQuery = {
      text: "SELECT id, title, performer FROM songs WHERE album_id = $1",
      values: [id],
    };
    const { rows: songs } = await this._executeQuery(songsQuery);

    const album = albumResult.rows[0];
    
    return {
      id: album.id,
      name: album.name,
      year: album.year,
      coverUrl: album.cover,
      songs,
    };
  }

  async editAlbumById(id, { name, year }) {
    const query = {
      text: "UPDATE albums SET name = $1, year = $2 WHERE id = $3 RETURNING id",
      values: [name, year, id],
    };

    const { rowCount } = await this._executeQuery(query);
    if (!rowCount) throw new NotFoundError("Gagal memperbarui album. Id tidak ditemukan");
  }

  async deleteAlbumById(id) {
    const query = {
      text: "DELETE FROM albums WHERE id = $1 RETURNING id",
      values: [id],
    };

    const { rowCount } = await this._executeQuery(query);
    if (!rowCount) throw new NotFoundError("Album gagal dihapus. Id tidak ditemukan");
  }

  async editAlbumCoverById(id, coverUrl) {
    const query = {
      text: 'UPDATE albums SET cover = $1 WHERE id = $2 RETURNING id',
      values: [coverUrl, id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Gagal memperbarui cover album. Id tidak ditemukan');
    }
  }

  async addAlbumLike(userId, albumId) {
    const id = `like-${nanoid(16)}`;

    const checkQuery = {
      text: 'SELECT id FROM user_album_likes WHERE user_id = $1 AND album_id = $2',
      values: [userId, albumId],
    };

    const checkResult = await this._pool.query(checkQuery);
    if (checkResult.rows.length > 0) {
      throw new InvariantError('Album sudah disukai');
    }

    const albumQuery = {
      text: 'SELECT id FROM albums WHERE id = $1',
      values: [albumId],
    };

    const albumResult = await this._pool.query(albumQuery);
    if (!albumResult.rows.length) {
      throw new NotFoundError('Album tidak ditemukan');
    }

    const query = {
      text: 'INSERT INTO user_album_likes VALUES($1, $2, $3) RETURNING id',
      values: [id, userId, albumId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Gagal menyukai album');
    }

    await this._cacheService.delete(`album_likes:${albumId}`);
    return result.rows[0].id;
  }

  async deleteAlbumLike(userId, albumId) {
    const query = {
      text: 'DELETE FROM user_album_likes WHERE user_id = $1 AND album_id = $2 RETURNING id',
      values: [userId, albumId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Gagal batal menyukai album');
    }

    await this._cacheService.delete(`album_likes:${albumId}`);
  }

  async getAlbumLikes(albumId) {
    try {
      const result = await this._cacheService.get(`album_likes:${albumId}`);
      if (result !== null) {
        return {
          likes: parseInt(result, 10),
          source: 'cache',
        };
      }
    } catch (error) {
      console.error('Cache error:', error);
    }

    const query = {
      text: 'SELECT COUNT(*) as count FROM user_album_likes WHERE album_id = $1',
      values: [albumId],
    };

    const result = await this._pool.query(query);
    const likes = parseInt(result.rows[0].count, 10);

    try {
      await this._cacheService.set(`album_likes:${albumId}`, likes.toString(), 1800);
    } catch (error) {
      console.error('Cache error:', error);
    }

    return {
      likes,
      source: 'database',
    };
  }
}

module.exports = AlbumsService;