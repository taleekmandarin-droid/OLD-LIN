import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const client = createClient({
  projectId: 'r9hdlbf9',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: true, // Changed to true for faster client-side reads
  token: undefined, // No token needed for public reads
})

const builder = imageUrlBuilder(client)

export function urlFor(source) {
  return builder.image(source)
}