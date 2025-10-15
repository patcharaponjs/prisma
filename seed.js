const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main(){
  try{
    // Upsert categories
    const fiction = await prisma.category.upsert({ where: { name: 'Fiction' }, update: {}, create: { name: 'Fiction' } })
    const nonfic = await prisma.category.upsert({ where: { name: 'Non-Fiction' }, update: {}, create: { name: 'Non-Fiction' } })

    // Upsert books into Books table via Model Book mapped to Books
    await prisma.book.upsert({ where: { id: 1 }, update: {}, create: { title: 'The Example Novel', categoryId: fiction.id } })
    await prisma.book.upsert({ where: { id: 2 }, update: {}, create: { title: 'A Non-Fiction Guide', categoryId: nonfic.id } })

    console.log('Seed complete')

    const categories = await prisma.category.findMany({ include: { books: true } })
    console.dir(categories, { depth: null })
    
    // Create products
    const prod1 = await prisma.product.upsert({ where: { id: 1 }, update: {}, create: { name: 'Widget', price: 9.99 } })
    const prod2 = await prisma.product.upsert({ where: { id: 2 }, update: {}, create: { name: 'Gadget', price: 19.99 } })

    // Create an order with items
    const order = await prisma.order.create({
      data: {
        items: {
          create: [
            { product: { connect: { id: prod1.id } }, quantity: 2 },
            { product: { connect: { id: prod2.id } }, quantity: 1 },
          ]
        }
      },
      include: { items: { include: { product: true } } }
    })
    console.log('Created order with items:')
    console.dir(order, { depth: null })
  }catch(e){
    console.error('Seed error', e.message)
  }finally{
    await prisma.$disconnect()
  }
}

main()
