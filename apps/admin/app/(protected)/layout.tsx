import React from 'react';
import ClientShell from '@/app/(protected)/_components/ClientShell';
import 'components/styles/variables.scss';
import 'components/styles/keyframes.scss';


const Layout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <ClientShell>{children}</ClientShell>
  );
};

export default Layout;
