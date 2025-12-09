// ในไฟล์ components/AnimatedNumber.js
import React, { useEffect, useState } from "react";
import { useSpring, animated } from "react-spring";

const AnimatedNumber = ({ value }) => {
  const [currentValue, setCurrentValue] = useState(0);

  const { number } = useSpring({
    from: { number: currentValue },
    to: { number: value },
    config: { duration: 1000 },
    onRest: () => setCurrentValue(value),
  });

  return (
    <animated.span>
      {number.to((n) =>
        n.toLocaleString(undefined, { maximumFractionDigits: 0 })
      )}
    </animated.span>
  );
};

export default AnimatedNumber;
