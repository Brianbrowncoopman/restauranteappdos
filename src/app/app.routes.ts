import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login', // Cambiamos el inicio de 'home' a 'login'
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then( m => m.LoginPage)
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'control-temperatura',
    loadComponent: () => import('./pages/control-temperatura/control-temperatura.page').then( m => m.ControlTemperaturaPage)
  },
  
  {
    path: 'temp-bodega',
    loadComponent: () => import('./pages/temp-bodega/temp-bodega.page').then( m => m.TempBodegaPage)
  },
  {
    path: 'control-productos',
    loadComponent: () => import('./pages/control-productos/control-productos.page').then( m => m.ControlProductosPage)
  },
  {
    path: 'venta-dia',
    loadComponent: () => import('./pages/venta-dia/venta-dia.page').then( m => m.VentaDiaPage)
  },
  {
    path: 'comedor',
    loadComponent: () => import('./pages/comedor/comedor.page').then( m => m.ComedorPage)
  },
  {
    path: 'informes',
    loadComponent: () => import('./pages/informes/informes.page').then( m => m.InformesPage)
  },
  {
    path: 'pedido-bodega',
    loadComponent: () => import('./pages/pedidobodega/pedidobodega.page').then( m => m.PedidoPage)
  },
  {
    path: 'temp-cocina',
    loadComponent: () => import('./pages/temp-cocina/temp-cocina.page').then( m => m.TempCocinaPage)
  },
  {
    path: 'temp-comedor',
    loadComponent: () => import('./pages/temp-comedor/temp-comedor.page').then( m => m.TempComedorPage)
  },
  {
    path: 'temp-bodega',
    loadComponent: () => import('./pages/temp-bodega/temp-bodega.page').then( m => m.TempBodegaPage)
  },  {
    path: 'facturas',
    loadComponent: () => import('./pages/facturas/facturas.page').then( m => m.FacturasPage)
  },
  {
    path: 'global',
    loadComponent: () => import('./pages/global/global.page').then( m => m.GlobalPage)
  },
  {
    path: 'inventario',
    loadComponent: () => import('./pages/inventario/inventario.page').then( m => m.InventarioPage)
  },
  {
    path: 'datos',
    loadComponent: () => import('./pages/datos/datos.page').then( m => m.DatosPage)
  }

  
];
