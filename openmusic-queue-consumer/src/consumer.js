require('dotenv').config();
const amqp = require('amqplib');
const PlaylistsService = require('./services/Playlists/PlaylistsService');
const MailSender = require('./services/MailSender');

const init = async () => {
  const playlistsService = new PlaylistsService();
  const mailSender = new MailSender();

  const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
  const channel = await connection.createChannel();

  await channel.assertQueue('export:playlist', {
    durable: true,
  });

  channel.consume('export:playlist', async (message) => {
    try {
      const { playlistId, targetEmail } = JSON.parse(message.content.toString());

      console.log(`Processing playlist export: ${playlistId} to ${targetEmail}`);

      const playlist = await playlistsService.getSongsFromPlaylist(playlistId);
      
      const data = {
        playlist: {
          id: playlist.id,
          name: playlist.name,
          songs: playlist.songs,
        },
      };

      const attachments = [
        {
          filename: 'playlist.json',
          content: JSON.stringify(data, null, 2),
        },
      ];

      await mailSender.sendEmail(
        targetEmail,
        'Export Playlist',
        'Terlampir hasil dari ekspor playlist',
        attachments
      );

      console.log(`Playlist export sent successfully to ${targetEmail}`);
    } catch (error) {
      console.error('Error processing message:', error);
    }

    channel.ack(message);
  });

  console.log('Consumer is running. Press CTRL+C to exit.');
};

process.on('SIGINT', () => {
  console.log('Consumer stopped');
  process.exit(0);
});

init().catch(console.error);