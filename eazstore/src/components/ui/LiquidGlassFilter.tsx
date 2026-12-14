import React from "react";

/**
 * LiquidGlassFilter
 * Global SVG displacement & optical light-bending filter for realistic liquid glass refraction.
 * Combines feTurbulence for organic micro-ripples and feDisplacementMap for light deflection.
 */
export const LiquidGlassFilter: React.FC = () => {
  return (
    <svg
      className="pointer-events-none fixed -top-[9999px] -left-[9999px] h-0 w-0 opacity-0 select-none overflow-hidden"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Primary liquid refraction filter: real lens-like edge warping and water-droplet refraction */}
        <filter
          id="liquid-glass-refraction"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.015 0.025"
            numOctaves="2"
            seed="42"
            result="turb"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="turb"
            scale="28"
            xChannelSelector="R"
            yChannelSelector="G"
            result="displaced"
          />
        </filter>

        {/* Specular edge sheen filter for rims */}
        <filter
          id="liquid-glass-specular"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="blur" />
          <feSpecularLighting
            in="blur"
            surfaceScale="2"
            specularConstant="1.2"
            specularExponent="20"
            lightingColor="#ffffff"
            result="specular"
          >
            <fePointLight x="80" y="30" z="200" />
          </feSpecularLighting>
          <feComposite in="specular" in2="SourceAlpha" operator="in" result="specular-clip" />
          <feComposite in="SourceGraphic" in2="specular-clip" operator="arithmetic" k1="0" k2="1" k3="0.35" k4="0" />
        </filter>
      </defs>
    </svg>
  );
};

export default LiquidGlassFilter;
