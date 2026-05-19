import React, { useContext } from 'react'
import './AllProductComponent.css'
import { Link, redirect, useLoaderData, useRevalidator } from 'react-router-dom'
import customFetch from '../../Utils/customFetch'
import { ShopContext } from '../../Context/ShopContext'
import { toast } from 'react-toastify'

export const loader = async () => {
  try {
    const { data } = await customFetch.get('/products/allproducts');
    return data.products;
  } catch (error) {
    console.log(error)
    return redirect('/');
  }
}

const AllProductComponent = () => {
  const { revalidate } = useRevalidator()
  const { fetchAllProducts } = useContext(ShopContext)

  const all_products = useLoaderData();

  const handleDelete = async (productId) => {
    try {
      await customFetch.delete(`/products/${productId}`)
      toast.success('Producto eliminado')
      fetchAllProducts(true)   // actualiza el contexto global
      revalidate()             // recarga el loader de esta página
    } catch (error) {
      toast.error(error?.response?.data?.msg || 'Error al eliminar')
    }
  }

  return (
    <div className="list-product">
      <h1>Lista de productos</h1>
      <div className="listproduct-format-main">
        <p>Productos</p>
        <p>Titulo</p>
        <p>Precio</p>
        <p>Stock</p>
        <p>Categoria</p>
        <p>Acciones</p>
      </div>
      <div className="listproduct-allproducts">
        <hr />
        {all_products.map((product, index) => (
          <React.Fragment key={index}>
            <div className="listproduct-format-main listproduct-format">
              <img
                src={product.image ? `http://localhost:5100/${product.image.replace(/public[/\\]uploads[/\\]/, '')}` : ''}
                alt=""
                className="listproduct-product-icon"
              />
              <p>{product.title}</p>
              <p>${product.price}</p>
              <p className={product.stock === 0 ? 'stock-zero' : ''}>{product.stock ?? 0}</p>
              <p>{product.category}</p>
              <div className="listproduct-allproducts-btn">
                <Link to={`/admin/edit-product/${product._id}`}><button>Editar</button></Link>
                <button onClick={() => handleDelete(product._id)}>Eliminar</button>
              </div>
            </div>
            <hr />
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

export default AllProductComponent
