/** Convert a decimal currency amount to integer minor units without float drift. */
export function toMinorUnits(amount:number):number{if(!Number.isFinite(amount)||amount<0)throw new RangeError("Amount must be a finite non-negative number");return Math.round((amount+Number.EPSILON)*100);}
export function fromMinorUnits(amount:number):number{if(!Number.isInteger(amount)||amount<0)throw new RangeError("Minor units must be a non-negative integer");return amount/100;}
export function formatINR(amount:number):string{if(!Number.isFinite(amount))throw new RangeError("Amount must be finite");return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(amount);}
