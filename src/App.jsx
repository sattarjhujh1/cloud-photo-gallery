
import { useState, useEffect, useCallback } from 'react'
import { useAuth } from 'react-oidc-context'
import { uploadPhoto, getPhotos, deletePhoto } from './s3Service'
import './App.css'

function App() {
  const auth = useAuth()

  const [images, setImages] = useState([])
  const [loadingImages, setLoadingImages] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const cognitoDomain =
    'https://eu-north-1hjq1hucvy.auth.eu-north-1.amazoncognito.com'

  const clientId = '7m4o01kj9nd79rmf86r1dtvrrf'
  const idToken = auth.user?.id_token

  // Load photos from AWS S3
  const loadGallery = useCallback(
    async (showLoading = true) => {
      if (!idToken) return

      if (showLoading) {
        setLoadingImages(true)
      }

      try {
        const photos = await getPhotos(idToken)
        setImages(photos)
        setError('')
      } catch (err) {
        console.error('Gallery loading error:', err)
        setError(err.message || 'Unable to load gallery.')
      } finally {
        setLoadingImages(false)
      }
    },
    [idToken],
  )

  useEffect(() => {
    if (auth.isAuthenticated && idToken) {
      loadGallery(false)
    }
  }, [auth.isAuthenticated, idToken, loadGallery])

  // Upload photo to S3
  async function handleUpload(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.')
      event.target.value = ''
      return
    }

    setUploading(true)
    setError('')

    try {
      await uploadPhoto(file, idToken)
      await loadGallery()
      alert('Photo uploaded successfully!')
    } catch (err) {
      console.error('Upload error:', err)
      setError(err.message || 'Photo upload failed.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  // Delete photo from S3
  async function handleDelete(key) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this photo?',
    )

    if (!confirmed) return

    try {
      await deletePhoto(key, idToken)
      await loadGallery()
    } catch (err) {
      console.error('Delete error:', err)
      setError(err.message || 'Photo deletion failed.')
    }
  }

  // Sign out
  async function handleSignOut() {
    await auth.removeUser()

    const logoutUri = 'https://main.doh5fcvronk3o.amplifyapp.com'

    window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`
  }

  if (auth.isLoading) {
    return <div className="app">Loading CloudGallery...</div>
  }

  if (auth.error) {
    return (
      <div className="app">
        <h2>Authentication Error</h2>
        <p>{auth.error.message}</p>
        <button onClick={() => auth.signinRedirect()}>Try Again</button>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2>CloudGallery.</h2>

        <div className="nav-links">
          {auth.isAuthenticated ? (
            <>
              <span>My Gallery</span>
              <span>{auth.user?.profile?.email}</span>

              <button className="login-btn" onClick={handleSignOut}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <span>My Gallery</span>

              <button
                className="login-btn"
                onClick={() => auth.signinRedirect()}
              >
                Login / Sign Up
              </button>
            </>
          )}
        </div>
      </nav>

      <main className="container">
        <section className="hero-section">
          <p className="eyebrow">YOUR PERSONAL CLOUD SPACE</p>

          <h1>Every picture has a story.</h1>

          <p className="subtitle">
            Store, organize and explore your favorite memories in one beautiful
            place.
          </p>

          {auth.isAuthenticated ? (
            <>
              <label className="upload-btn">
                {uploading ? 'Uploading...' : '+ Upload Photos'}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  disabled={uploading}
                  hidden
                />
              </label>

              <p className="upload-note">
                Welcome, {auth.user?.profile?.email}
              </p>
            </>
          ) : (
            <>
              <button
                className="upload-btn"
                onClick={() => auth.signinRedirect()}
              >
                Login to Access Gallery
              </button>

              <p className="upload-note">
                Sign in to access your personal gallery.
              </p>
            </>
          )}
        </section>

        {auth.isAuthenticated && (
          <section className="gallery-section">
            <div className="gallery-heading">
              <div>
                <h2>My Collection</h2>
                <p>Your uploaded photographs</p>
              </div>

              <span className="image-count">{images.length} Photos</span>
            </div>

            {error && <p className="error-message">{error}</p>}

            {loadingImages ? (
              <div className="empty-state">
                <h3>Loading your photos...</h3>
              </div>
            ) : images.length === 0 ? (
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

                    <button onClick={() => handleDelete(image.key)}>
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer>
        <p>CloudGallery © 2026 | Powered by AWS</p>
      </footer>
    </div>
  )
}

export default App
