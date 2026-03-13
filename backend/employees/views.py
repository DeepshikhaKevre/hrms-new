import datetime
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count
from django.shortcuts import get_object_or_404
from .models import Employee, Attendance
from .serializers import EmployeeSerializer, EmployeeDetailSerializer, AttendanceSerializer
def success_response(data=None, message="Success", status_code=status.HTTP_200_OK):
    return Response(
        {'success': True, 'message': message, 'data': data},
        status=status_code
    )
def error_response(message, errors=None, status_code=status.HTTP_400_BAD_REQUEST):
    return Response(
        {'success': False, 'message': message, 'errors': errors},
        status=status_code
    )
class EmployeeListCreateView(APIView):
    def get(self, request):
        employees  = Employee.objects.all()
        serializer = EmployeeSerializer(employees, many=True)
        return success_response(
            data=serializer.data,
            message=f"Found {len(serializer.data)} employees."
        )
    def post(self, request):
        serializer = EmployeeSerializer(data=request.data)
        if serializer.is_valid():
            employee = serializer.save()
            return success_response(
                data=EmployeeSerializer(employee).data,
                message="Employee created successfully.",
                status_code=status.HTTP_201_CREATED
            )
        return error_response(
            message="Please fix the errors below.",
            errors=serializer.errors
        )
class EmployeeDetailView(APIView):
    def get(self, request, pk):
        employee   = get_object_or_404(Employee, pk=pk)
        serializer = EmployeeDetailSerializer(employee)
        return success_response(data=serializer.data)
    def delete(self, request, pk):
        employee = get_object_or_404(Employee, pk=pk)
        name     = employee.full_name
        employee.delete()
        return success_response(message=f"Employee '{name}' has been deleted.")
class AttendanceListCreateView(APIView):
    def get(self, request):
        records = Attendance.objects.select_related('employee').all()
        employee_id = request.query_params.get('employee_id')
        date        = request.query_params.get('date')
        if employee_id:
            records = records.filter(employee_id=employee_id)
        if date:
            records = records.filter(date=date)
        serializer = AttendanceSerializer(records, many=True)
        return success_response(
            data=serializer.data,
            message=f"Found {len(serializer.data)} attendance records."
        )
    def post(self, request):
        serializer = AttendanceSerializer(data=request.data)
        if serializer.is_valid():
            record = serializer.save()
            return success_response(
                data=AttendanceSerializer(record).data,
                message="Attendance marked successfully.",
                status_code=status.HTTP_201_CREATED
            )
        return error_response(
            message="Could not mark attendance. Please check the details.",
            errors=serializer.errors
        )
class AttendanceDetailView(APIView):
    def put(self, request, pk):
        record     = get_object_or_404(Attendance, pk=pk)
        serializer = AttendanceSerializer(record, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return success_response(data=serializer.data, message="Attendance updated.")
        return error_response(message="Could not update attendance.", errors=serializer.errors)
    def delete(self, request, pk):
        record = get_object_or_404(Attendance, pk=pk)
        record.delete()
        return success_response(message="Attendance record deleted.")
class DashboardView(APIView):
    def get(self, request):
        today = datetime.date.today()
        total_employees = Employee.objects.count()
        dept_counts = list(
            Employee.objects
            .values('department')
            .annotate(count=Count('id'))
            .order_by('-count')
        )
        present_today = Attendance.objects.filter(date=today, status='Present').count()
        absent_today = Attendance.objects.filter(date=today, status='Absent').count()
        return success_response(data={
            'total_employees':      total_employees,
            'total_present_today':  present_today,
            'total_absent_today':   absent_today,
            'department_breakdown': dept_counts,
        })