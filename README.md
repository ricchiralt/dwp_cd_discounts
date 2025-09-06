# DWP CD Discounts Module

A PrestaShop 1.6+ module that implements a "Buy 5 Get 1 Free" promotion for compact discs. When customers purchase 5 CDs from the promotional category, they receive the cheapest CD for free (up to €9).

## Overview

This module automatically applies a promotional discount for CD purchases. When a customer adds 5 or more CDs from the promotional category (ID 1201) to their cart, the module calculates how many free CDs they qualify for and applies a 100% discount on the cheapest qualifying items.

## Features

- ✅ **Automatic 5x4 Promotion**: Buy 5 CDs, get the cheapest one free
- ✅ **Price Cap Protection**: Only applies to CDs under €9 to prevent abuse
- ✅ **Category-Specific**: Only applies to promotional CD category (ID 1201)
- ✅ **Multiple Discounts**: Supports multiple free CDs (10 CDs = 2 free, 15 CDs = 3 free, etc.)
- ✅ **Real-time Cart Updates**: Automatically recalculates when cart changes
- ✅ **Custom Database Tracking**: Maintains discount association with carts
- ✅ **Automatic Cleanup**: Removes expired or invalid discounts

## How It Works

### Discount Calculation Logic
1. **Category Filter**: Identifies CDs in promotional category (1201)
2. **Quantity Check**: Counts total qualifying CDs in cart
3. **Discount Calculation**: `floor(total_cds / 5)` determines number of free CDs
4. **Price Sorting**: Sorts CDs by price (cheapest first)
5. **Price Cap Validation**: Only applies to CDs ≤ €9
6. **Discount Application**: Creates cart rule for total discount amount

### Example Scenarios
```
5 CDs (€3, €5, €7, €8, €12) → 1 free CD (€3) ✅
5 CDs (€10, €11, €12, €13, €14) → No discount (all over €9) ❌
10 CDs (€2, €3, €4, €5, €6, €7, €8, €9, €10, €11) → 2 free CDs (€2 + €3) ✅
```

### Cart Rule Management
- **Dynamic Creation**: Creates unique cart rules for each qualifying cart
- **Time-Limited**: Rules expire after 1 hour for security
- **Customer-Specific**: Tied to specific customer and cart
- **Category-Restricted**: Discount only applies to promotional CD category

## Requirements

- **PrestaShop**: 1.6+ (tested up to current version)
- **PHP**: 5.6+ or 7.x
- **Database**: MySQL 5.5+
- **Category Setup**: Promotional CD category with ID 1201
- **Product Configuration**: CDs must be properly categorized

## Installation

1. Download or clone this repository
2. Upload the `dwp_cd_discounts` folder to your PrestaShop `modules/` directory
3. Go to PrestaShop Admin → Modules → Modules & Services
4. Find "DWP CD Discounts" and click Install
5. The module will automatically:
   - Create the `dwp_cart_rules` tracking table
   - Register the `actionCartSave` hook

## Database Schema

The module creates a custom table for tracking discount associations:

```sql
CREATE TABLE `ps_dwp_cart_rules` (
    `id_dwp_cart_rule` INT(11) UNSIGNED NOT NULL AUTO_INCREMENT,
    `id_cart_rule` INT(11) UNSIGNED NOT NULL,
    `id_cart` INT(11) UNSIGNED NOT NULL,
    `id_customer` INT(11) UNSIGNED NOT NULL,
    PRIMARY KEY (`id_dwp_cart_rule`),
    KEY `id_cart` (`id_cart`)
);
```

## Configuration

The module works with these default settings (configurable in code):

```php
$id_categoria_cds = 1201;           // Promotional CD category ID
$precio_maximo_descuento = 9.00;   // Maximum price for free CD (€9)
$minimum_quantity = 5;              // CDs needed for 1 free CD
```

### Customizing Settings

To modify the promotion parameters, edit these variables in `dwp_cd_discounts.php`:

```php
// Line 86: Change promotional category
$id_categoria_cds = 1201; // Change to your CD category ID

// Line 87: Adjust maximum discount price
$precio_maximo_descuento = 9.00; // Change maximum price for free CD

// Line 101: Modify quantity requirement
floor(count($productos_en_categoria) / 5); // Change 5 to different requirement
```

## Module Architecture

### Core Methods

**`hookActionCartSave($params)`**
- Triggered on every cart update
- Main logic for discount calculation and application

**`aplicarDescuento($cart, $monto_descuento)`**
- Creates and applies cart rule with calculated discount
- Sets up category restrictions and customer limitations

**`eliminarDescuento($cart)`**
- Removes existing discounts before recalculating
- Cleans up cart rules and database entries

### Hook Integration
- **Hook**: `actionCartSave`
- **Trigger**: Every cart modification (add/remove/update products)
- **Scope**: All cart changes that affect product quantities

## Discount Rule Details

### Cart Rule Properties
- **Name**: "Oferta 5x4 en CD's hasta 9€" (5x4 CD Offer up to €9)
- **Type**: Amount discount (not percentage)
- **Restrictions**: Category 1201 only
- **Duration**: 1 hour from creation
- **Usage**: Single use per customer
- **Code**: Auto-generated unique code

### Security Features
- **Customer Binding**: Rules tied to specific customers
- **Time Expiration**: Auto-expires after 1 hour
- **Category Restriction**: Only applies to promotional category
- **Price Validation**: Prevents discounts on expensive items
- **Input Validation**: Uses PrestaShop's validation methods

## Troubleshooting

### Common Issues

**Discount not applying:**
1. Verify products are in category 1201
2. Check that cheapest CD is under €9
3. Ensure customer has exactly 5+ qualifying CDs
4. Verify cart is properly saved and hooks are firing

**Multiple discounts not working:**
1. Check if previous cart rules are being properly removed
2. Verify database table `dwp_cart_rules` exists and is accessible
3. Confirm cart rule creation permissions

**Performance issues:**
1. Monitor database queries on high-traffic sites
2. Consider caching product category lookups
3. Optimize cart rule cleanup frequency

### Debug Information

The module includes a debug log file at `debug.log`. To enable detailed logging, add debug statements in key methods:

```php
// Add at the beginning of hookActionCartSave
error_log("CD Discounts: Processing cart " . $cart->id, 3, dirname(__FILE__) . '/debug.log');
```

## Uninstallation

The module provides complete cleanup on uninstall:

1. Removes the `dwp_cart_rules` database table
2. Deletes all orphaned cart rules created by the module
3. Unregisters the `actionCartSave` hook
4. No manual cleanup required

## Customization Examples

### Change Promotion to 3x2
```php
// Line 101: Change from 5 to 3
$num_descuentos_a_aplicar = floor(count($productos_en_categoria) / 3);
```

### Increase Price Cap to €15
```php
// Line 87: Change maximum price
$precio_maximo_descuento = 15.00;
```

### Apply to Different Category
```php
// Line 86: Change category ID
$id_categoria_cds = 1205; // Your category ID
```

## Performance Considerations

- **Cart Hook Frequency**: Hook fires on every cart change
- **Product Category Lookups**: Cached by PrestaShop but still queries database
- **Cart Rule Creation**: Creates database entries on each qualifying cart
- **Cleanup Process**: Automatic but may accumulate data over time

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Test thoroughly with different cart scenarios
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For issues, feature requests, or questions:

1. Check the [Issues](https://github.com/ricchiralt/dwp_cd_discounts/issues) page
2. Create a new issue with:
   - PrestaShop version
   - Module version
   - Steps to reproduce
   - Expected vs actual behavior

## Changelog

### v1.0.0
- Initial release
- 5x4 promotional discount system
- Category-based product filtering
- Price cap protection (€9)
- Custom cart rule management
- Database tracking system
- Automatic cleanup on uninstall

---

**Made with ❤️ by Desarrollo Web Profesional**  
**Website**: [https://desarrollowebprofesional.com](https://desarrollowebprofesional.com)