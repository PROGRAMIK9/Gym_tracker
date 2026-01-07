import {
    QueryClient,
    QueryClientProvider,
} from '@tanstack/react-query';
import {
    RouterProvider,
    createRouter,
    createRoute,
    createRootRoute,
} from '@tanstack/react-router';
import { Dashboard } from './features/Dashboard';
import { Login } from './features/Login';
import { Register } from './features/Register';
import { Profile } from './features/Profile';
import { Layout } from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

const queryClient = new QueryClient();

// Root Layout
const rootRoute = createRootRoute({
    component: Layout,
});

// Routes
const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => (
        <ProtectedRoute>
            <Dashboard />
        </ProtectedRoute>
    ),
});

const loginRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/login',
    component: Login,
});

const registerRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/register',
    component: Register,
});

const profileRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/profile',
    component: () => (
        <ProtectedRoute>
            <Profile />
        </ProtectedRoute>
    ),
});

const routeTree = rootRoute.addChildren([indexRoute, loginRoute, registerRoute, profileRoute]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <RouterProvider router={router} />
            </AuthProvider>
        </QueryClientProvider>
    );
}

export default App;
