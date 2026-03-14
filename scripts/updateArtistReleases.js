import fetch from "node-fetch"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
 process.env.SUPABASE_URL,
 process.env.SUPABASE_KEY
)

async function getArtists(){

 const {data} = await supabase
  .from("artists")
  .select("*")

 return data
}

async function getLatestRelease(id){

 const res = await fetch(
  `https://api.spotify.com/v1/artists/${id}/albums?include_groups=album&limit=1`,
  {
   headers:{
    Authorization:`Bearer ${process.env.SPOTIFY_TOKEN}`
   }
  }
 )

 const data = await res.json()

 const album = data.items[0]

 if(!album) return null

 return {
  title: album.name,
  date: album.release_date,
  cover: album.images[0]?.url
 }
}

async function run(){

 const artists = await getArtists()

 for(const artist of artists){

  const latest = await getLatestRelease(artist.spotify_id)

  if(!latest) continue

  await supabase
   .from("artists")
   .update({
    latest_release: latest.title,
    latest_release_date: latest.date,
    latest_release_cover: latest.cover
   })
   .eq("spotify_id",artist.spotify_id)

 }

}

run()
