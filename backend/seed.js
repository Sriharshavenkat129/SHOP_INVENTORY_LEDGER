const pool = require('./db')
const bcrypt = require('bcryptjs')

const seed = async () => {
    const ownerPass = await bcrypt.hash('owner123', 10)
    const staffPass = await bcrypt.hash('staff123', 10)
    const client = await pool.connect()
    try {
        //starting a transaction
        await client.query('BEGIN')

        //inserting usesrs and getting their unique IDs
        const owner = await client.query(
            `INSERT INTO USERS (NAME,EMAIL,PASSWORD,ROLE)
            VALUES($1,$2,$3,$4) ON CONFLICT (EMAIL)
            DO UPDATE SET NAME=EXCLUDED.NAME , ROLE = EXCLUDED.ROLE
            RETURNING USER_ID`
            , ['owner', 'owner@shop.com', ownerPass, 'owner']
        )
        const staff = await client.query(
            `INSERT INTO USERS (NAME,EMAIL,PASSWORD,ROLE)
            VALUES($1,$2,$3,$4) ON CONFLICT (EMAIL)
            DO UPDATE SET NAME=EXCLUDED.NAME , ROLE = EXCLUDED.ROLE
            RETURNING USER_ID`
            , ['staff', 'staff@shop.com', staffPass, 'staff']
        )

        //inserting products and getting their unique IDs
        const products = [
            {
                sku:'GRO-001',
                name:'basmathi rice',
                category:'grocery',
                unit:'kg',
                price:120.0,
                low_stock_threshold:10
            },
            {
                sku:'FASH-001',
                name:'white shirt',
                category:'fashion',
                unit:'piece',
                price:399.0,
                low_stock_threshold:5
            },
            {
                sku:'ELE-001',
                name:'electronic stove',
                category:'electronic',
                unit:'piece',
                price:1299.0,
                low_stock_threshold:10
            },
            {
                sku:'OTH-001',
                name:'A4 paper',
                category:'other',
                unit:'box',
                price:100.0,
                low_stock_threshold:5
            },
            {
                sku:'OTH-002',
                name:'milk',
                category:'other',
                unit:'liter',
                price:68.0,
                low_stock_threshold:10
            },
        ]

        const product_ids = []
        for (const product of products) {
            const res = await client.query(
                `INSERT INTO PRODUCTS (SKU,NAME,CATEGORY,UNIT,PRICE,LOW_STOCK_THRESHOLD)
                    VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT (SKU) DO UPDATE SET NAME=EXCLUDED.NAME , CATEGORY = EXCLUDED.CATEGORY
                    RETURNING PRODUCT_ID`
                    ,[  product.sku,
                        product.name,
                        product.category,
                        product.unit,
                        product.price,
                        product.low_stock_threshold
                    ]
            )
            product_ids.push(res.rows[0].product_id)
        }

        // inserting stock movements unsing the user and product IDs
        const ownerId=owner.rows[0].user_id
        const staffId=staff.rows[0].user_id

        const [riceId,tshirtId,stoveId,paperId,milkId]=[...product_ids]

        const movementsData = [
      // Basmati Rice: 50 - 15 + 2 - 2 = 35 kg (Healthy)
      { product_id: riceId, user_id: ownerId, movement_type: "purchase_in", quantity: 50, reason: "Opening wholesale stock" },
      { product_id: riceId, user_id: staffId, movement_type: "sale_out", quantity: -15, reason: "Retail counter sales" },
      { product_id: riceId, user_id: staffId, movement_type: "return", quantity: 2, reason: "Customer unopened return" },
      { product_id: riceId, user_id: ownerId, movement_type: "adjustment", quantity: -2, reason: "Damaged sack during audit" },

      // stove: 12 - 9 = 3 pieces (Low stock: 3 <= 5)
      { product_id: stoveId, user_id: ownerId, movement_type: "purchase_in", quantity: 12, reason: "Initial electronics batch" },
      { product_id: stoveId, user_id: staffId, movement_type: "sale_out", quantity: -9, reason: "Weekend gadget sale" },

      // Cotton T-Shirt: 20 - 5 + 1 = 16 pieces (Healthy)
      { product_id: tshirtId, user_id: ownerId, movement_type: "purchase_in", quantity: 20, reason: "New season stock arrival" },
      { product_id: tshirtId, user_id: staffId, movement_type: "sale_out", quantity: -5, reason: "Walk-in customer billing" },
      { product_id: tshirtId, user_id: staffId, movement_type: "return", quantity: 1, reason: "Size exchange return" },

      // milk: 10 - 10 = 0 liters (Out of stock: 0 <= 6)
      { product_id: milkId, user_id: ownerId, movement_type: "purchase_in", quantity: 10, reason: "Supplier delivery #104" },
      { product_id: milkId, user_id: staffId, movement_type: "sale_out", quantity: -10, reason: "Sold out morning batch" },

      // A4 Paper Ream: 6 - 2 = 4 boxes (Exact low-stock boundary: 4 <= 4)
      { product_id: paperId, user_id: ownerId, movement_type: "purchase_in", quantity: 6, reason: "Stationery restock" },
      { product_id: paperId, user_id: staffId, movement_type: "sale_out", quantity: -2, reason: "Office bulk order" },
    ];
        
    //clearing the stock_movements table before seeding 
    await client.query('DELETE FROM STOCK_MOVEMENTS WHERE PRODUCT_ID = ANY($1::UUID[])',[[].concat(product_ids)]) 

    for(const movement of movementsData){
        await client.query(
            `INSERT INTO STOCK_MOVEMENTS (PRODUCT_ID,USER_ID,MOVEMENT_TYPE,QUANTITY,REASON)
            VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING
            `
            ,[
                movement.product_id,
                movement.user_id,
                movement.movement_type,
                movement.quantity,
                movement.reason
            ]
        )
    }

    //committing the transaction
    await client.query('COMMIT')
    console.log('database seeded successfully (users:2 , products: 5, movements : 13)')

    }
    catch (err) {
        await client.query('ROLLBACK')
        console.error('Error executing query', err.stack)
    }
    finally {
        console.log('Releasing client back to pool')
        await client.release()
    }
}

seed()