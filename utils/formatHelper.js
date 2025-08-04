const formatCurrency = (value) => {
    return `$${value.toLocaleString('es-AR')}`;
};
  
module.exports = { formatCurrency };
  