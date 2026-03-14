import fetch from "node-fetch"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
 process.env.SUPABASE_URL,
 process.env.SUPABASE_KEY
)

async function getPlaylistTracks(){

 const res = await fetch(
  `https://api.spotify.com/v1/playlists/${process.env.PLAYLIST_ID}/tracks?limit=100`,
  {
   headers:{
    Authorization:`Bearer ${process.env.SPOTIFY_TOKEN}`
   }
  }
 )

 const data = await res.json()
 return data.items
}

async function run(){

 const tracks = await getPlaylistTracks()

 for(const item of tracks){

  const track = item.track
  const artist = track.artists[0]
  const album = track.album

  await supabase.from("artists").upsert({
   spotify_id: artist.id,
   name: artist.name,
   spotify_url: artist.external_urls.spotify
  })

  await supabase.from("albums").upsert({
   spotify_id: album.id,
   artist_spotify_id: artist.id,
   name: album.name,
   release_date: album.release_date,
   cover: album.images[0]?.url,
   total_tracks: album.total_tracks,
   type: album.album_type
  })

  await supabase.from("songs").upsert({
   spotify_id: track.id,
   title: track.name,
   artist_spotify_id: artist.id,
   album_spotify_id: album.id,
   album_cover: album.images[0]?.url,
   track_number: track.track_number,
   preview_url: track.preview_url
  })

 }

}

run()
