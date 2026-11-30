import './main.css';

const isAdminRoute = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/');

if (isAdminRoute) {
  import('./admin.js');
} else {
  import('./site.js');
}
