Build a mobile-first web app for a wholesale trader / warehouse owner in Pakistan to manage stock and calculate average price.

The user buys goods in bulk (like wheat, rice, fertilizer, etc.) at different rates over time and wants to know his current stock value and average purchase price at any moment.

Core Features:

1.  **Dashboard**
    - Show total stock available in KG
    - Show total stock value in PKR
    - Show current average price per 40 KG (1 Maund)
    - Show current average price per 100 KG
    - Show recent transactions list

2.  **Add Purchase (Stock In)**
    - Form fields: Date, Item Name, Quantity, Quantity Unit (KG / Maund 40kg / 100kg bag), Rate, Rate Unit (Per 40 KG / Per 100 KG)
    - When user enters rate per 40 KG, automatically show converted rate per 100 KG, and vice versa.
    - Formula: Rate per 100 KG = (Rate per 40 KG / 40) * 100
    - On save, add quantity to total stock and recalculate the new weighted average price.
    - Weighted Average Formula: ((Old Stock KG * Old Avg Price per KG) + (New Stock KG * New Price per KG)) / (Old Stock KG + New Stock KG)

3.  **Add Sale (Stock Out)**
    - Form fields: Date, Item Name, Quantity, Quantity Unit, Selling Rate, Rate Unit (Per 40 KG / Per 100 KG)
    - Deduct quantity from stock.
    - Average purchase price should NOT change on sale.
    - Show profit/loss on this sale: (Selling Price per KG - Average Purchase Price per KG) * Quantity Sold in KG

4.  **Stock List**
    - Support multiple items (e.g., Wheat, Rice, Sugar)
    - For each item show: Total KG in stock, Total Maunds (KG/40), Average Price per 40 KG, Average Price per 100 KG, Total Value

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