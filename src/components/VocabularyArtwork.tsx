export function VocabularyArtwork({
  image,
  alt,
}: {
  image: string
  alt: string
}) {
  return (
    <figure className="vocabulary-artwork">
      <img src={image} alt={alt} decoding="async" />
    </figure>
  )
}
