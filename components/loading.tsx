import Image from 'next/image'

export default function LoadingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <div className="relative w-full max-w-[500px] aspect-[16/9]">
        <Image
          src="/frieren-dance.gif"
          alt="Frieren Dancing"
          fill
          className="object-contain"
          priority
        />
      </div>
      <p className="mt-4 text-lg text-muted-foreground">Loading...</p>
    </div>
  )
}
