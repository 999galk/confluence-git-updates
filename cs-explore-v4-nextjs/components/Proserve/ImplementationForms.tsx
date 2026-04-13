'use client';

import Head from 'next/head';

type Props = {
  meta: any;
};

export default function ImplementationForms({ meta }: Props) {
  return (
    <>
      <Head>
        <title>Implementation Kantata Forms</title>
      </Head>
      <div style={{ height: '100vh', width: '100%', overflow: 'hidden' }}>
        <iframe
          src="/proserve/index.html"
          style={{ width: '100%', height: '100%', border: 'none' }}
        />
      </div>
    </>
  );
}
