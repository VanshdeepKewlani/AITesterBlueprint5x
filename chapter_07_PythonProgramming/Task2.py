dividend = int(input("Enter the dividend: "))
divisor = int(input("Enter the divisor: "))

# Part1
quotient = dividend // divisor
remainder = dividend % divisor

print(f"The quotient is {quotient} and the remainder is {remainder}")   

#Part2
quotient, remainder = divmod(dividend, divisor)
print(f"The quotient is {quotient} and the remainder is {remainder} using divmod function")   