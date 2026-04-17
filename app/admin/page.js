'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Navbar from '../../components/Navbar'

export default function AdminPanel() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    price: '',
    sale_price: '',
    category: 'shirts',
    image_url: '',
    sizes: [],
    description: '',
    in_stock: true
  })

  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  useEffect(() => {
    fetchProducts()
    setupStorage()
  }, [])

  const setupStorage = async () => {
    // Create storage bucket if it doesn't exist
    const { data: buckets } = await supabase.storage.listBuckets()
    const productBucket = buckets?.find(b => b.name === 'products')
    
    if (!productBucket) {
      await supabase.storage.createBucket('products', {
        public: true
      })
    }
  }

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setProducts(data)
    }
    setLoading(false)
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const uploadImage = async () => {
    if (!imageFile) return formData.image_url

    setUploading(true)
    const fileExt = imageFile.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    const filePath = `${fileName}`

    const { data, error } = await supabase.storage
      .from('products')
      .upload(filePath, imageFile)

    setUploading(false)

    if (error) {
      alert('Error uploading image: ' + error.message)
      return null
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('products')
      .getPublicUrl(filePath)

    return publicUrl
  }

  const handleSizeToggle = (size) => {
    const newSizes = formData.sizes.includes(size)
      ? formData.sizes.filter(s => s !== size)
      : [...formData.sizes, size]
    setFormData({ ...formData, sizes: newSizes })
  }

  const generateSlug = (name) => {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Upload image if new one was selected
    let imageUrl = formData.image_url
    if (imageFile) {
      imageUrl = await uploadImage()
      if (!imageUrl) return // Upload failed
    }

    const productData = {
      ...formData,
      image_url: imageUrl,
      slug: formData.slug || generateSlug(formData.name),
      price: parseFloat(formData.price),
      sale_price: formData.sale_price ? parseFloat(formData.sale_price) : null
    }

    if (editingProduct) {
      // Update existing product
      const { error } = await supabase
        .from('products')
        .update(productData)
        .eq('id', editingProduct.id)

      if (!error) {
        alert('Product updated successfully!')
      } else {
        alert('Error: ' + error.message)
      }
    } else {
      // Create new product
      const { error } = await supabase
        .from('products')
        .insert([productData])

      if (!error) {
        alert('Product added successfully!')
      } else {
        alert('Error: ' + error.message)
      }
    }

    resetForm()
    fetchProducts()
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      slug: product.slug,
      price: product.price,
      sale_price: product.sale_price || '',
      category: product.category,
      image_url: product.image_url || '',
      sizes: product.sizes || [],
      description: product.description || '',
      in_stock: product.in_stock
    })
    setImagePreview(product.image_url)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)

      if (!error) {
        alert('Product deleted!')
        fetchProducts()
      }
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      price: '',
      sale_price: '',
      category: 'shirts',
      image_url: '',
      sizes: [],
      description: '',
      in_stock: true
    })
    setImageFile(null)
    setImagePreview(null)
    setEditingProduct(null)
    setShowForm(false)
  }

  const availableSizes = ['xs', 's', 'm', 'l', 'xl', 'xxl']

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Product Management</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-accent text-white px-6 py-3 rounded hover:bg-opacity-80 transition"
          >
            {showForm ? 'Cancel' : '+ Add Product'}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white p-6 rounded-lg mb-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Product Image</label>
                <div className="flex gap-4 items-start">
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded focus:border-accent focus:outline-none text-gray-900"
                    />
                    <p className="text-xs text-gray-500 mt-1">Upload a product photo (JPG, PNG, etc.)</p>
                  </div>
                  {imagePreview && (
                    <div className="w-32 h-40 border rounded overflow-hidden">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded focus:border-accent focus:outline-none text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded focus:border-accent focus:outline-none text-gray-900"
                  >
                    <option value="shirts">Shirts</option>
                    <option value="pants">Pants</option>
                    <option value="winter">Winter</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Price (LE) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    step="0.01"
                    className="w-full px-4 py-2 border border-gray-300 rounded focus:border-accent focus:outline-none text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Sale Price (LE) - Optional</label>
                  <input
                    type="number"
                    name="sale_price"
                    value={formData.sale_price}
                    onChange={handleInputChange}
                    step="0.01"
                    placeholder="Leave empty if not on sale"
                    className="w-full px-4 py-2 border border-gray-300 rounded focus:border-accent focus:outline-none text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Available Sizes</label>
                <div className="flex gap-2 flex-wrap">
                  {availableSizes.map(size => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handleSizeToggle(size)}
                      className={`px-4 py-2 rounded border transition ${
                        formData.sizes.includes(size)
                          ? 'bg-accent text-white border-accent'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-accent'
                      }`}
                    >
                      {size.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Description - Optional</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                  placeholder="Product details, fabric, care instructions, etc."
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:border-accent focus:outline-none resize-none text-gray-900"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="in_stock"
                  checked={formData.in_stock}
                  onChange={handleInputChange}
                  className="w-4 h-4"
                />
                <label className="text-sm font-medium text-gray-700">In Stock</label>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={uploading}
                  className="bg-accent text-white px-6 py-3 rounded hover:bg-opacity-80 transition disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : editingProduct ? 'Update Product' : 'Add Product'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-500 text-white px-6 py-3 rounded hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Products List */}
        <div className="bg-white rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Image</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Price</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Stock</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    No products yet. Add your first product!
                  </td>
                </tr>
              ) : (
                products.map(product => (
                  <tr key={product.id} className="border-t border-gray-200">
                    <td className="px-4 py-3">
                      {product.image_url ? (
                        <img src={product.image_url} alt={product.name} className="w-16 h-20 object-cover rounded" />
                      ) : (
                        <div className="w-16 h-20 bg-gray-200 rounded flex items-center justify-center text-gray-400 text-xs">
                          No image
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-900">{product.name}</td>
                    <td className="px-4 py-3 text-gray-600 capitalize">{product.category}</td>
                    <td className="px-4 py-3 text-gray-900">
                      {product.sale_price ? (
                        <>
                          <span className="line-through text-gray-400 text-sm">LE {product.price}</span>
                          <br />
                          <span className="text-accent font-semibold">LE {product.sale_price}</span>
                        </>
                      ) : (
                        `LE ${product.price}`
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded ${product.in_stock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {product.in_stock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}