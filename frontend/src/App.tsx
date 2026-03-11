import { Route, BrowserRouter as Router, Routes } from 'react-router';
import { ScrollToTop } from './components/common/ScrollToTop';
import { protectedRoutes, publicRoutes } from './routes';
import AppLayout from './layout/AppLayout';
import { Auth } from './routes/route';
// import OldRoutes from './routes/oldRoutes';

export default function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
        {/* <OldRoutes /> */}
        <Routes>
          {/* Public Routes Dashboard Layout */}
          <Route element={<AppLayout />}>
            {protectedRoutes.map((route, idx) => (
              <Route
                path={route.path}
                element={<Auth>{route.component}</Auth>}
                key={idx}
                index={idx == 0 ? true : false}
              />
            ))}
          </Route>

          {publicRoutes.map((route, idx) => (
            <Route path={route.path} element={<>{route.component}</>} key={idx} />
          ))}
        </Routes>
      </Router>
    </>
  );
}
