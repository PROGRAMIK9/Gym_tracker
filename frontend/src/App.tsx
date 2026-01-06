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
import { Layout } from './components/Layout';

const queryClient = new QueryClient();

// Root Layout
const rootRoute = createRootRoute({
    component: Layout,
});

// Routes
const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: Dashboard,
});

const routeTree = rootRoute.addChildren([indexRoute]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
        </QueryClientProvider>
    );
}

export default App;
