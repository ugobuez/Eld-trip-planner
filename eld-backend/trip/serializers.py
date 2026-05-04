from rest_framework import serializers


class TripInputSerializer(serializers.Serializer):
    current_location = serializers.CharField(max_length=300)
    pickup_location = serializers.CharField(max_length=300)
    dropoff_location = serializers.CharField(max_length=300)
    cycle_used_hours = serializers.FloatField(min_value=0, max_value=70)
