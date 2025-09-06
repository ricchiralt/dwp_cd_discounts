$(document).ready(function() {
    // Function to log the count
    function logCDCount(count) {
        if (typeof count !== 'undefined') {
            console.log('Cantidad de productos de la categoría 1201: ' + count);
        }
    }

    // Initial log on page load
    if (typeof cd_discount_count !== 'undefined') {
        logCDCount(cd_discount_count);
    }

    // Override ajaxCart.add to intercept the JSON response
    if (typeof ajaxCart !== 'undefined') {
        var originalAdd = ajaxCart.add;
        ajaxCart.add = function(idProduct, idCombination, addedFromProductPage, caller, quantity, whishlist) {
            // Call the original function
            originalAdd(idProduct, idCombination, addedFromProductPage, caller, quantity, whishlist);

            // After the original call, we need to get the updated count.
            // We can do this by overriding the ajaxCart.updateCart method
            // or by listening to a custom event if the theme provides one.
            // For default-bootstrap theme, we can check the cart update response.
        };

        // It's more reliable to listen to the response of the cart update
        $(document).ajaxComplete(function(event, xhr, settings) {
            if (settings.url.indexOf('controller=cart') > -1 && settings.data.indexOf('ajax=true') > -1) {
                try {
                    var json = $.parseJSON(xhr.responseText);
                    if (json.cd_discount_count !== undefined) {
                        logCDCount(json.cd_discount_count);
                    }
                } catch (e) {
                    // Not a valid JSON response, do nothing
                }
            }
        });
    }
});