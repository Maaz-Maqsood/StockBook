Build a mobile-first inventory and sales app for a business owner in Pakistan to manage products and calculate average prices.

The user records purchases and sales of products (for example, headphones, chargers, groceries, or other goods) at different rates over time and wants to know current stock value and average purchase price.

Core Features:

1.  **Dashboard**
    - Show total stock available in units
    - Show total stock value in PKR
    - Show average purchase price per 1, 10, and 100 units
    - Show recent transactions list

2.  **Add Purchase (Stock In)**
    - Form fields: Date, Product Name, Quantity, Quantity Unit (1 / 10 / 100 units), Rate, and Rate Unit (per 1 / 10 / 100 units)
    - Show the equivalent rate for another unit size when a rate is entered.
    - On save, add quantity to total stock and recalculate the new weighted average price.
    - Weighted Average Formula: ((Old Units * Old Avg Price per Unit) + (New Units * New Price per Unit)) / (Old Units + New Units)

3.  **Add Sale (Stock Out)**
    - Form fields: Date, Product Name, Quantity, Quantity Unit (1 / 10 / 100 units), Selling Rate, and Rate Unit (per 1 / 10 / 100 units)
    - Deduct quantity from stock.
    - Average purchase price should NOT change on sale.
    - Show profit/loss on this sale: (Selling Price per Unit - Average Purchase Price per Unit) * Units Sold

4.  **Stock List**
    - Support multiple products (e.g., headphones, chargers, or groceries)
    - For each product show: Total Units in stock, Average Price per 1 / 10 / 100 units, and Total Value

5.  **Transaction History**
    - List all purchases and sales with date, type, quantity, rate, and total amount
    - Allow edit and delete of a transaction, and recalculate stock and average price after edit/delete
    - Filter by item and by date

6.  **Multi-Device Sync**
    - User can log in with mobile number / email
    - Data is saved in cloud (Firebase / Supabase) so the same stock is visible on another mobile phone with same login

Design Requirements:
- Simple, clean UI in English with large numbers, easy for a non-technical trader to use
- Mobile-first design, big buttons
- Currency format: PKR with commas, e.g., Rs. 3,250
- Use green as primary color

Tech Stack:
- React + Tailwind CSS for frontend
- Firebase or Supabase for database and authentication
- Make it a PWA so it can be installed on Android home screen like an app