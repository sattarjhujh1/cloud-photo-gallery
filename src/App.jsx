
import { useState } from 'react'
import './App.css'

function App() {
  const [images, setImages] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)

  function handleUpload(event) {
    const file = event.target.files[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.')
      return
    }

    const imageUrl = URL.createObjectURL(file)

    setImages((previous) => [
      ...previous,
      {
        id: Date.now(),
        name: file.name,
        url: imageUrl,
      },
    ])

    event.target.value = ''
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2>CloudGallery.</h2>
        <div className="nav-links">
          <span>My Gallery</span>
          <button className="login-btn" disabled>
            Login with Google (Coming Soon)
          </button>
        </div>
      </nav>

      <main className="container">
        <section className="hero-section">
          <p className="eyebrow">YOUR PERSONAL CLOUD SPACE</p>
          <h1>Every picture has a story.</h1>
          <p className="subtitle">
            Store, organize and explore your favorite memories
            in one beautiful place.
          </p>

          <label className="upload-btn">
            + Upload Photos
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              hidden
            />
          </label>
          <p className="upload-note">
            Image preview for local testing
          </p>
        </section>

        <section className="gallery-section">
          <div className="gallery-heading">
            <div>
              <h2>My Collection</h2>
              <p>Your uploaded photographs</p>
            </div>
            <span className="image-count">
              {images.length} Photos
            </span>
          </div>

          {images.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▧</div>
              <h3>Your gallery is waiting</h3>
              <p>Upload your first photo to get started.</p>
            </div>
          ) : (
            <div className="gallery-grid">
              {images.map((image) => (
                <div className="photo-card" key={image.id}>
                  <img src={image.url} alt={image.name} />
                  <p>{image.name}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>CloudGallery © 2026 | Powered by AWS (Coming Soon)</p>
      </footer>
    </div>
  )
}

export default App
