"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Check, Plus } from "lucide-react"
import { ProductProps } from "@/data/product"
import CMSSkeletonComponent from "@/components/table-01"
import { Checkbox } from "@/components/ui/checkbox"

export default function Component() {
  const [data, setData] = useState<ProductProps[]>([])
  const [loading ,setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState<ProductProps | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [checkBox, setCheckBox] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  // Fetch products from API on mount
  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((products) => setData(products))
      .finally(() => setLoading(false))
  }, [])

  const handleRowClick = (item: ProductProps) => {
    setFormData({ ...item })
    setIsDialogOpen(true)
  }

  // Save (create or update)
  const handleSave = async () => {
    if (formData) {
      const isNew = !data.some((item) => item.id === formData.id)
      try {
        if (isNew) {
          // Create
          const formDataToSend = new FormData();
          // Append all fields except img
          Object.entries(formData).forEach(([key, value]) => {
            if (key !== 'img' && value !== undefined) {
              if (Array.isArray(value)) {
                formDataToSend.append(key, value.join(','));
              } else {
                formDataToSend.append(key, value as string);
              }
            }
          });
          // Append image files if present
          if (selectedFiles && selectedFiles.length > 0) {
            for (const file of selectedFiles) {
              formDataToSend.append('file', file);
            }
          }
          const res = await fetch('/api/products', {
            method: 'POST',
            body: formDataToSend,
          });
          if (!res.ok) {
            const err = await res.json();
            alert('Failed to add product: ' + (err?.error || JSON.stringify(err)));
            return;
          }
          const newProduct = await res.json();
          setData((prev) => [...prev, newProduct]);
        } else {
          // Update
          const res = await fetch('/api/products', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
          });
          if (!res.ok) {
            const err = await res.json();
            alert('Failed to update product: ' + (err?.message || JSON.stringify(err)));
            return;
          }
          const updatedProduct = await res.json();
          setData((prev) => prev.map((item) => (item.id === updatedProduct.id ? updatedProduct : item)));
        }
        setIsDialogOpen(false);
        setFormData(null);
        setSelectedFiles([]);
      } catch (e) {
        alert('An error occurred: ' + e);
      }
    }
  }

  const handleDelete = () => {
    setCheckBox(!checkBox)
  }

  const handleDeleteAll = async () => {
    if (selectedIds.length === 0) return;
    for (const id of selectedIds) {
      const res = await fetch('/api/products', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert('Failed to delete product: ' + (err?.error || JSON.stringify(err)));
        return;
      }
    }
    setData((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
    setSelectedIds([]);
    setCheckBox(false);
  }

  const handleInputChange = (field: keyof ProductProps, value: string | number | string[] | number[] | undefined) => {
    if (formData) {
      setFormData({
        ...formData,
        [field]: value,
      })
    }
  }

  const handleArrayChange = (field: "categories" | "included", value: string) => {
    if (formData) {
      const arrayValue = value
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item)
      setFormData({
        ...formData,
        [field]: arrayValue,
      })
    }
  }

  const handleNewForm = () => {
    setFormData({
      id: Date.now().toString(),
      title: "",
      slug: "",
      categories: [],
      img: [],
      price: 0,
      year: 0,
      model: "",
      included: [],
    })
    setIsDialogOpen(true)
  }

  if (loading) {
    return <div><CMSSkeletonComponent/></div>
  }

  return (
    <div className="mx-auto p-6">
    <div>
          <Button variant="ghost" onClick={handleNewForm}><Plus className='bg-black rounded p-0.5' color='white' />New Item</Button>
          <Button variant="ghost" onClick={handleDelete}><Check className='bg-black rounded p-0.5' color='white' />Select</Button>
    </div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">CMS Content Management</h1>
        <p className="text-muted-foreground">Click on any row to edit the content</p>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              {checkBox && (
                  <TableHead>
                    Checkbox
                  </TableHead>
                )
              }
              <TableHead>Title</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Categories</TableHead>
              <TableHead>Image</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Year</TableHead>
              <TableHead>Model</TableHead>
              <TableHead>Included</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow key={item.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleRowClick(item)}>
                {checkBox && (
                    <TableCell onClick={e => e.stopPropagation()}>
                      <Checkbox
                        checked={selectedIds.includes(item.id)}
                        onCheckedChange={checked => {
                          setSelectedIds(prev => checked ? [...prev, item.id] : prev.filter(id => id !== item.id));
                        }}
                      />
                    </TableCell>
                  )
                }
                <TableCell className="font-medium">{item.title}</TableCell>
                <TableCell className="text-muted-foreground">{item.slug}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {item.categories.map((category, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {category}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  <Image
                    src={item.img[0] || "/placeholder.svg"}
                    alt={item.title}
                    width={40}
                    height={40}
                    className="rounded object-cover"
                  />
                </TableCell>
                <TableCell>&#8377;{item.price.toLocaleString()}</TableCell>
                <TableCell>{item.year}</TableCell>
                <TableCell>{item.model}</TableCell>
                <TableCell>
                  <div className="max-w-[200px]">
                    <p className="text-sm text-muted-foreground truncate">{(item.included ?? []).join(", ")}</p>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Content</DialogTitle>
            <DialogDescription>Make changes to the selected item. Click save when you&apos;re done.</DialogDescription>
          </DialogHeader>

          {formData && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">
                  Title
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="slug" className="text-right">
                  Slug
                </Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => handleInputChange("slug", e.target.value)}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="categories" className="text-right">
                  Categories
                </Label>
                <Input
                  id="categories"
                  value={formData.categories.join(", ")}
                  onChange={(e) => handleArrayChange("categories", e.target.value)}
                  className="col-span-3"
                  placeholder="Separate with commas"
                />
              </div>

                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="images" className="text-right">
                    Images
                  </Label>
                  <div className="col-span-3 flex flex-col gap-2">
                    <div className="flex flex-wrap gap-4">
                      {(formData.img || []).map((imgUrl, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-1">
                          <Image
                            src={imgUrl || "/placeholder.svg"}
                            alt={formData.title}
                            width={80}
                            height={80}
                            className="object-cover rounded-md border"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              const newImgs = [...(formData.img || [])]
                              newImgs.splice(idx, 1)
                              handleInputChange("img", newImgs)
                            }}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                    <Input
                      type="file"
                      multiple
                      onChange={e => setSelectedFiles(Array.from(e.target.files || []))}
                      accept="image/*"
                    />
                  </div>
                </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">
                  Price
                </Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => handleInputChange("price", Number.parseFloat(e.target.value) || 0)}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="year" className="text-right">
                  Year
                </Label>
                <Input
                  id="year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => handleInputChange("year", Number.parseInt(e.target.value) || 0)}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="model" className="text-right">
                  Model
                </Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) => handleInputChange("model", e.target.value)}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="included" className="text-right">
                  Included
                </Label>
                <Textarea
                  id="included"
                  value={(formData.included ?? []).join(", ")}
                  onChange={(e) => handleArrayChange("included", e.target.value)}
                  className="col-span-3"
                  placeholder="Separate with commas"
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSave}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {
        checkBox && (
          <div>
            <Button onClick={handleDeleteAll}>Delete</Button>
          </div>
        )
      }
    </div>
  )
}
