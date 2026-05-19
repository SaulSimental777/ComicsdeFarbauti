import React, { useState } from 'react'
import './EditProductComponent.css'
import customFetch from '../../Utils/customFetch'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { PRODUCT_CATEGORY, GENRE_CATEGORY } from '../../../../Utils/Constants'

const EditProductComponent = ({ product, onProductUpdated }) => {
  const navigate = useNavigate()

  const imageUrl = product.image
    ? `http://localhost:5100/${product.image.replace(/public[\\/]uploads[\\/]/, '')}`
    : ''

  const [formData, setFormData] = useState({
    title:              product.title              || '',
    price:              product.price              ?? '',
    stock:              product.stock              ?? 0,
    category:           product.category           || '',
    artistWriter:       product.artistWriter        || '',
    coverArtist:        product.coverArtist         || '',
    publisher:          product.publisher           || '',
    countryManufacture: product.countryManufacture  || '',
    language:           product.language            || '',
    format:             product.format              || '',
    style:              product.style               || '',
    genre:              product.genre               || '',
    type:               product.type               || '',
    description:        product.description         || '',
  })

  const [previewImage, setPreviewImage] = useState(null)
  const [imageFile, setImageFile]       = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      setPreviewImage(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const payload = new FormData()
      Object.entries(formData).forEach(([key, val]) => payload.append(key, val))
      if (imageFile) {
        payload.append('image', imageFile)
      } else {
        payload.append('image', product.image || '')
      }

      await customFetch.patch(`/products/${product._id}`, payload)
      toast.success('Producto actualizado')
      if (onProductUpdated) onProductUpdated()
      navigate('/admin/all-products')
    } catch (error) {
      toast.error(error?.response?.data?.msg || 'Error al actualizar')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="edit-product">
      <div className="edit-product-image">
        <img
          src={previewImage || imageUrl}
          alt={product.title}
          onError={(e) => { e.target.style.display = 'none' }}
        />
        <label htmlFor="file-input">
          <div className="edit-area">
            <input
              type="file"
              name="image"
              id="file-input"
              hidden
              accept="image/*"
              onChange={handleImageChange}
            />
          </div>
        </label>
      </div>

      <div className="edit-product-elements">
        <h1>Editar Producto</h1>
        <form onSubmit={handleSubmit}>

          <div className="edit-product-container">
            <div className="edit-product-itemfield">
              <p>Titulo</p>
              <input type="text" name="title" value={formData.title} onChange={handleChange} />
            </div>
            <div className="edit-product-itemfield">
              <p>Precio</p>
              <input type="number" name="price" value={formData.price} onChange={handleChange} />
            </div>
            <div className="edit-product-itemfield">
              <p>Cantidad (Stock)</p>
              <input type="number" name="stock" value={formData.stock} min="0" onChange={handleChange} />
            </div>
            <div className="edit-product-itemfield">
              <p>Categoria</p>
              <select name="category" className="add-product-selector" value={formData.category} onChange={handleChange}>
                {Object.values(PRODUCT_CATEGORY).map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="edit-product-container">
            <div className="edit-product-itemfield">
              <p>Artista/Escritor</p>
              <input type="text" name="artistWriter" value={formData.artistWriter} onChange={handleChange} />
            </div>
            <div className="edit-product-itemfield">
              <p>Portada</p>
              <input type="text" name="coverArtist" value={formData.coverArtist} onChange={handleChange} />
            </div>
          </div>

          <div className="edit-product-container">
            <div className="edit-product-itemfield">
              <p>Editorial</p>
              <input type="text" name="publisher" value={formData.publisher} onChange={handleChange} />
            </div>
            <div className="edit-product-itemfield">
              <p>Region de Manufactura</p>
              <input type="text" name="countryManufacture" value={formData.countryManufacture} onChange={handleChange} />
            </div>
          </div>

          <div className="edit-product-container">
            <div className="edit-product-itemfield">
              <p>Idioma</p>
              <input type="text" name="language" value={formData.language} onChange={handleChange} />
            </div>
            <div className="edit-product-itemfield">
              <p>Formato</p>
              <input type="text" name="format" value={formData.format} onChange={handleChange} />
            </div>
          </div>

          <div className="edit-product-container">
            <div className="edit-product-itemfield">
              <p>Estilo</p>
              <input type="text" name="style" value={formData.style} onChange={handleChange} />
            </div>
            <div className="edit-product-itemfield">
              <p>Genero</p>
              <select name="genre" className="add-product-selector" value={formData.genre} onChange={handleChange}>
                {Object.values(GENRE_CATEGORY).map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div className="edit-product-itemfield">
              <p>Tipo</p>
              <input type="text" name="type" value={formData.type} onChange={handleChange} />
            </div>
          </div>

          <div className="edit-product-container">
            <div className="edit-product-description">
              <p>Descripcion</p>
              <input type="text" name="description" value={formData.description} onChange={handleChange} />
            </div>
          </div>

          <button type="submit" className="edit-product-btn" disabled={isSubmitting}>
            {isSubmitting ? 'ACTUALIZANDO...' : 'ACTUALIZAR'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default EditProductComponent
